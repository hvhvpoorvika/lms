import React, { useEffect, useRef, useState } from "react";
import "./lecture.css";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { server } from "../../main";
import Loading from "../../components/loading/Loading";
import * as faceapi from "face-api.js";
import toast from "react-hot-toast";

const Lecture = ({ user }) => {
  const [lectures, setLectures] = useState([]);
  const [lecture, setLecture] = useState({});
  const [loading, setLoading] = useState(true);
  const [lecLoading, setLecLoading] = useState(false);

  /* ================= ADMIN STATES ================= */
  const [show, setShow] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState(null);
  const [videoPrev, setVideoPrev] = useState("");
  const [btnLoading, setBtnLoading] = useState(false);

  /* ================= COMPLETION ================= */
  const [completedLectures, setCompletedLectures] = useState([]);

  const params = useParams();
  const navigate = useNavigate();

  /* ================= EMOTION ================= */
  const webcamRef = useRef(null);
  const lectureVideoRef = useRef(null);

  const [emotion, setEmotion] = useState("neutral");
  const [emotionScore, setEmotionScore] = useState(0);
  const [isWatching, setIsWatching] = useState(false);

  const lastSpokenEmotion = useRef("");

  const emotionQuotes = {
    sad: "Don't give up. You are learning step by step."
  };

  /* ================= ACCESS ================= */
  if (user && user.role !== "admin" && !user.subscription.includes(params.id)) {
    return navigate("/");
  }

  /* ================= LOAD MODELS ================= */
  useEffect(() => {
    const loadModels = async () => {
      await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
      await faceapi.nets.faceExpressionNet.loadFromUri("/models");
    };
    loadModels();
  }, []);

  /* ================= CAMERA ================= */
  useEffect(() => {
    if (!lecture.video) return;

    navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
      if (webcamRef.current) webcamRef.current.srcObject = stream;
    });
  }, [lecture]);

  /* ================= EMOTION DETECTION ================= */
  useEffect(() => {
    if (!isWatching) return;

    const interval = setInterval(async () => {
      if (!webcamRef.current) return;

      const detection = await faceapi
        .detectSingleFace(
          webcamRef.current,
          new faceapi.TinyFaceDetectorOptions({
            inputSize: 160,
            scoreThreshold: 0.5
          })
        )
        .withFaceExpressions();

      /* ===== NO FACE ===== */
      if (!detection) {
        lectureVideoRef.current?.pause();
        setEmotion("no face");
        setEmotionScore(0);
        return;
      } else {
        lectureVideoRef.current?.play();
      }

      const e = detection.expressions;

      let detectedEmotion = "neutral";
      let score = e.neutral;

      if (e.happy > 0.5 && e.happy > e.sad) {
        detectedEmotion = "happy";
        score = e.happy;
      } else if (e.sad > 0.5 && e.sad > e.happy) {
        detectedEmotion = "sad";
        score = e.sad;
      }

      setEmotion(detectedEmotion);
      setEmotionScore((score * 100).toFixed(1));

      /* ===== MOTIVATION FOR SAD ===== */
      if (detectedEmotion === "sad" && lastSpokenEmotion.current !== "sad") {
        lectureVideoRef.current?.pause();

        const msg = new SpeechSynthesisUtterance(emotionQuotes.sad);
        msg.onend = () => lectureVideoRef.current?.play();

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(msg);

        lastSpokenEmotion.current = "sad";
      }

      if (detectedEmotion !== "sad") {
        lastSpokenEmotion.current = "";
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isWatching]);

  /* ================= FETCH ================= */
  const fetchLectures = async () => {
    const { data } = await axios.get(
      `${server}/api/lectures/${params.id}`,
      { headers: { token: localStorage.getItem("token") } }
    );
    setLectures(data.lectures);
    setLoading(false);
  };

  const fetchLecture = async (id) => {
    setIsWatching(false);
    setLecLoading(true);

    const { data } = await axios.get(
      `${server}/api/lecture/${id}`,
      { headers: { token: localStorage.getItem("token") } }
    );

    setLecture(data.lecture);
    setLecLoading(false);
  };

  useEffect(() => {
    fetchLectures();
  }, []);

  /* ================= ADMIN HANDLERS ================= */
  const changeVideoHandler = (e) => {
    const file = e.target.files[0];
    setVideo(file);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => setVideoPrev(reader.result);
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setBtnLoading(true);

    const myForm = new FormData();
    myForm.append("title", title);
    myForm.append("description", description);
    myForm.append("file", video);

    try {
      const { data } = await axios.post(
        `${server}/api/course/${params.id}`,
        myForm,
        { headers: { token: localStorage.getItem("token") } }
      );

      toast.success(data.message);
      setShow(false);
      setTitle("");
      setDescription("");
      setVideo(null);
      setVideoPrev("");
      fetchLectures();
    } catch (err) {
      toast.error(err.response.data.message);
    }
    setBtnLoading(false);
  };

  const deleteHandler = async (id) => {
    if (!window.confirm("Delete this lecture?")) return;

    const { data } = await axios.delete(
      `${server}/api/lecture/${id}`,
      { headers: { token: localStorage.getItem("token") } }
    );

    toast.success(data.message);
    fetchLectures();
  };

  /* ================= UI ================= */
  return loading ? (
    <Loading />
  ) : (
    <div className="lecture-page">
      <div className="left" style={{ position: "relative" }}>
        {lecLoading ? (
          <Loading />
        ) : lecture.video ? (
          <>
            <video
              ref={lectureVideoRef}
              src={`${server}/${lecture.video}`}
              controls
              autoPlay
              width="100%"
              onPlay={() => setIsWatching(true)}
              onPause={() => setIsWatching(false)}
              onEnded={() => {
                setIsWatching(false);
                if (!completedLectures.includes(lecture._id)) {
                  setCompletedLectures((p) => [...p, lecture._id]);
                }
              }}
            />

            <video
              ref={webcamRef}
              autoPlay
              muted
              style={{
                position: "absolute",
                bottom: 15,
                right: 15,
                width: 140,
                border: "2px solid cyan",
                borderRadius: 10
              }}
            />

            <div style={{ color: "cyan" }}>
              Emotion: <b>{emotion.toUpperCase()}</b> ({emotionScore}%)
            </div>

            <h2>{lecture.title}</h2>
            <p>{lecture.description}</p>
          </>
        ) : (
          <h2>Select a Lecture</h2>
        )}
      </div>

      <div className="right">
        {user?.role === "admin" && (
          <button className="common-btn" onClick={() => setShow(!show)}>
            {show ? "Close" : "Add Lecture +"}
          </button>
        )}

        {show && (
          <form className="lecture-form" onSubmit={submitHandler}>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              required
            />
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              required
            />
            <input type="file" onChange={changeVideoHandler} required />
            {videoPrev && <video src={videoPrev} width="100%" controls />}
            <button disabled={btnLoading}>
              {btnLoading ? "Uploading..." : "Add Lecture"}
            </button>
          </form>
        )}

        {lectures.map((lec, i) => (
          <div key={lec._id}>
            <button
              className="lecture-btn"
              onClick={() => fetchLecture(lec._id)}
            >
              Lecture {i + 1}: {lec.title}
              {completedLectures.includes(lec._id) && (
                <span style={{ color: "lime", marginLeft: 8 }}>✔</span>
              )}
            </button>

            {user?.role === "admin" && (
              <button
                style={{ background: "red", color: "white" }}
                onClick={() => deleteHandler(lec._id)}
              >
                Delete
              </button>
            )}
          </div>
        ))}

        {user?.role !== "admin" && (
          <button
            className="common-btn"
            disabled={completedLectures.length !== lectures.length}
            onClick={() => navigate(`/course/${params.id}/quiz`)}
          >
            Start Final Quiz
          </button>
        )}
      </div>
    </div>
  );
};

export default Lecture;

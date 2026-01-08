import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./quiz.css";

const questions = [
  {
    q: "What does CPU stand for?",
    options: ["Central Process Unit", "Central Processing Unit", "Computer Personal Unit", "Control Processing Unit"],
    answer: 1
  },
  {
    q: "Which language is used for web apps?",
    options: ["Python", "Java", "JavaScript", "C++"],
    answer: 2
  },
  {
    q: "What does HTML stand for?",
    options: ["Hyper Text Markup Language", "High Text Machine Language", "Hyperlinks Text Markup Language", "None"],
    answer: 0
  },
  {
    q: "Which company developed React?",
    options: ["Google", "Facebook", "Microsoft", "Amazon"],
    answer: 1
  },
  {
    q: "Which one is NOT a database?",
    options: ["MongoDB", "MySQL", "Oracle", "React"],
    answer: 3
  },
  {
    q: "What does CSS stand for?",
    options: ["Cascading Style Sheets", "Creative Style System", "Color Style Sheets", "Computer Style Sheets"],
    answer: 0
  },
  {
    q: "Which protocol is used for secure communication?",
    options: ["HTTP", "FTP", "HTTPS", "SMTP"],
    answer: 2
  },
  {
    q: "Which is a NoSQL database?",
    options: ["MySQL", "MongoDB", "PostgreSQL", "Oracle"],
    answer: 1
  },
  {
    q: "What does API stand for?",
    options: ["Application Programming Interface", "Advanced Program Interaction", "Application Process Interface", "None"],
    answer: 0
  },
  {
    q: "Which is used for version control?",
    options: ["Git", "Docker", "NPM", "Node"],
    answer: 0
  },
  {
    q: "What does RAM do?",
    options: ["Stores permanent data", "Processes data", "Temporary memory", "Controls CPU"],
    answer: 2
  },
  {
    q: "Which framework is for frontend?",
    options: ["Node.js", "Django", "React", "Flask"],
    answer: 2
  },
  {
    q: "Which is backend language?",
    options: ["HTML", "CSS", "Node.js", "Bootstrap"],
    answer: 2
  },
  {
    q: "What is cloud computing?",
    options: ["Local storage", "Internet-based services", "Hardware only", "Offline system"],
    answer: 1
  },
  {
    q: "Which OS is open source?",
    options: ["Windows", "macOS", "Linux", "DOS"],
    answer: 2
  },
  {
    q: "What is IoT?",
    options: ["Internet of Tools", "Internet of Things", "Internal Online Tech", "None"],
    answer: 1
  },
  {
    q: "Which one is a JS runtime?",
    options: ["React", "Node.js", "Angular", "Vue"],
    answer: 1
  },
  {
    q: "Which tag is used for video?",
    options: ["<media>", "<movie>", "<video>", "<play>"],
    answer: 2
  },
  {
    q: "Which device routes data packets?",
    options: ["Switch", "Hub", "Router", "Repeater"],
    answer: 2
  },
  {
    q: "What is AI?",
    options: ["Automated Input", "Artificial Intelligence", "Advanced Internet", "None"],
    answer: 1
  }
];

const Quiz = () => {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  const handleOption = (index) => {
    const newAnswers = [...answers];
    newAnswers[current] = index;
    setAnswers(newAnswers);
  };

  const submitQuiz = () => setSubmitted(true);

  const score = answers.filter(
    (ans, i) => ans === questions[i].answer
  ).length;

  const pass = score >= 12; // 60% pass

  return (
    <div className="quiz-container">
      {!submitted ? (
        <>
          <h2>Final Assessment</h2>
          <h4>
            Question {current + 1} / {questions.length}
          </h4>

          <p className="question">{questions[current].q}</p>

          {questions[current].options.map((opt, i) => (
            <button
              key={i}
              className={`option-btn ${
                answers[current] === i ? "selected" : ""
              }`}
              onClick={() => handleOption(i)}
            >
              {opt}
            </button>
          ))}

          <div className="quiz-nav">
            {current > 0 && (
              <button onClick={() => setCurrent(current - 1)}>Prev</button>
            )}

            {current < questions.length - 1 ? (
              <button onClick={() => setCurrent(current + 1)}>Next</button>
            ) : (
              <button onClick={submitQuiz}>Submit</button>
            )}
          </div>
        </>
      ) : (
        <>
          <h2>Quiz Result</h2>
          <h3>
            Score: {score} / {questions.length}
          </h3>

          {pass ? (
            <div className="certificate">
              <h1>🎓 Certificate of Completion</h1>
              <p>This certifies that you have successfully completed</p>
              <h3>Technology Fundamentals </h3>
              <p>Score: {score} / {questions.length}</p>
              <p>Date: {new Date().toLocaleDateString()}</p>
              <button onClick={() => window.print()}>
                Download Certificate
              </button>
            </div>
          ) : (
            <>
              <p style={{ color: "red" }}>
                You did not pass. Please retry.
              </p>
              <button onClick={() => navigate(`/course/${id}`)}>
                Go Back to Lectures
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Quiz;

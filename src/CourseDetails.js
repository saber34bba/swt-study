// src/CourseDetails.js
import React, { useState } from 'react';

function CourseDetails({ selectedCourse, modules, currentModule, setCurrentModule, quizzes, onBack }) {
  // Interactive Panel Workspace States
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizChecked, setQuizChecked] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);

  // Dynamic Asset Resolver logic
  const getDownloadUrl = () => {
    // 1. If a specific module is selected and has its own PDF, prioritize it
    if (currentModule && currentModule.pdf_url) {
      if (currentModule.pdf_url.startsWith('http')) return currentModule.pdf_url;
      return `http://localhost:5000/uploads/${currentModule.pdf_url}`;
    }

    // 2. Fallback to global course book if the module doesn't have a unique file
    if (selectedCourse && selectedCourse.pdf_url) {
      if (selectedCourse.pdf_url.startsWith('http')) return selectedCourse.pdf_url;
      return `http://localhost:5000/uploads/${selectedCourse.pdf_url}`;
    }

    // 3. Fallback to course ID structural name string
    if (selectedCourse?.id) {
      return `http://localhost:5000/uploads/${selectedCourse.id}.pdf`;
    }

    return '#';
  };

  const currentDownloadUrl = getDownloadUrl();

  return (
    <>
      {/* Course Details Navbar */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white fixed-top shadow-sm" dir="rtl">
        <div className="container">
          <span className="navbar-brand fw-bold" style={{ cursor: 'pointer' }} onClick={onBack}>
            <i className="fas fa-landmark text-primary ms-2"></i>
            <span className="gradient-text">Smart Way Tch</span>
          </span>
          <div className="me-auto">
            <button onClick={onBack} className="btn btn-outline-primary btn-sm">العودة للوحة</button>
          </div>
        </div>
      </nav>

      {/* Main Core Layout */}
      <div className="container-fluid mt-5 pt-4" dir="rtl">
        <div className="row">
          
          {/* Main Video & Asset Section */}
          <div className="col-lg-8">
            <div className="ratio ratio-16x9 mb-3">
              {currentModule ? (
                <iframe 
                  src={`https://www.youtube.com/embed/${currentModule.youtube_video_id}`} 
                  title="YouTube video" 
                  allowFullScreen>
                </iframe>
              ) : (
                <div className="bg-dark text-white d-flex align-items-center justify-content-center rounded">
                  لا توجد محاور متاحة حالياً
                </div>
              )}
            </div>

            {/* Course Title and Progress Track Card */}
            <div className="card border-0 shadow-sm mb-3 text-end">
              <div className="card-body">
                <h3 className="fw-bold">{selectedCourse.title} - {currentModule ? currentModule.title : ''}</h3>
                <p className="text-muted">المدرس: د. أحمد الزبيري</p>

                <div className="progress mb-3" style={{ height: '10px' }}>
                  <div className="progress-bar bg-primary" style={{ width: `${progressPercent}%` }}></div>
                </div>

                <button className="btn btn-success" onClick={() => setProgressPercent(100)}>
                  <i className="fas fa-check-circle ms-2"></i>إكمال الدرس
                </button>
              </div>
            </div>

            {/* Split Screen Layer: PDF Reader & FIXED Interactive Quiz Sheet */}
            <div className="row g-3 mb-4">
              
              {/* PDF Column - UPDATED DYNAMIC DOWNLOADING LAYER */}
              <div className="col-md-6">
                <div className="card border-0 shadow-sm p-3 text-center d-flex flex-column justify-content-center align-items-center" style={{ height: '380px' }}>
                  <h6 className="fw-bold mb-3 w-100 text-end">
                    <i className="fas fa-file-pdf text-danger ms-2"></i>المقرر الدراسي (PDF)
                  </h6>
                  
                  <div className="my-auto">
                    <i className="fas fa-file-pdf text-danger mb-3 animate__animated animate__pulse animate__infinite" style={{ fontSize: '4.5rem' }}></i>
                    <h5>تحميل كتاب أو ملخص المادة</h5>
                    <p className="text-muted small px-3">
                      {currentModule?.pdf_url 
                        ? `تحميل الملف الخاص بمحور: ${currentModule.title}`
                        : "يمكنك الآن تحميل المقرر الدراسي بصيغة PDF مباشرة لمراجعته في أي وقت بدون إنترنت."}
                    </p>
                    
                    <a 
                      href={currentDownloadUrl}
                      target="_blank" 
                      rel="noopener noreferrer"
                      download={`file-${currentModule?.id || selectedCourse?.id}.pdf`}
                      className="btn btn-danger fw-bold px-4 py-2 mt-2 shadow-sm rounded-3"
                    >
                      <i className="fas fa-download ms-2"></i>
                      تحميل المقـرر الدراسي (PDF)
                    </a>
                  </div>
                </div>
              </div>

              {/* Quiz Sheet Column with Fixed Dynamic Styling */}
              <div className="col-md-6">
                <div className="card border-0 shadow-sm p-3 text-end" style={{ height: '380px', overflowY: 'auto' }}>
                  <h6 className="fw-bold mb-2">
                    <i className="fas fa-tasks text-success ms-2"></i>كويز التقييم ({quizzes.length} أسئلة)
                  </h6>
                  
                  {quizzes.map((q, index) => (
                    <div key={q.id} className="mb-4 p-2 bg-light rounded">
                      <p className="small fw-bold mb-2 text-primary">{index + 1}) {q.question_text}</p>
                      
                      {['A', 'B', 'C'].map((opt) => {
                        const isSelected = quizAnswers[q.id] === opt;
                        const isCorrectOption = q.correct_option === opt;

                        let btnClass = "bg-white text-dark"; 

                        if (quizChecked) {
                          if (isCorrectOption) {
                            btnClass = "btn-success text-white fw-bold"; 
                          } else if (isSelected) {
                            btnClass = "btn-danger text-white fw-bold"; 
                          }
                        } else if (isSelected) {
                          btnClass = "btn-primary text-white fw-bold"; 
                        }

                        return (
                          <button 
                            key={opt}
                            disabled={quizChecked}
                            onClick={() => setQuizAnswers({ ...quizAnswers, [q.id]: opt })}
                            className={`btn btn-sm w-100 text-end mb-1 border ${btnClass}`}
                            style={{ transition: 'all 0.2s ease-in-out' }}>
                            {opt === 'A' ? `أ) ${q.option_a}` : opt === 'B' ? `ب) ${q.option_b}` : `ج) ${q.option_c}`}
                          </button>
                        );
                      })}
                    </div>
                  ))}

                  {/* Submission and Evaluation Summary */}
                  {quizzes.length > 0 && !quizChecked && (
                    <button className="btn btn-primary btn-sm w-100 mt-2" onClick={() => setQuizChecked(true)}>
                      تصحيح كويز المحور
                    </button>
                  )}

                  {quizChecked && (
                    <div className="alert alert-info text-center mt-3 py-2 fw-bold small">
                      🎯 نتيجتك: {quizzes.filter(q => quizAnswers[q.id] === q.correct_option).length} من أصل {quizzes.length}
                      <button 
                        className="btn btn-outline-secondary btn-sm d-block mx-auto mt-2 w-50" 
                        onClick={() => { setQuizChecked(false); setQuizAnswers({}); }}>
                        إعادة المحاولة
                      </button>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Lessons Sidebar Layer */}
          <div className="col-lg-4 text-end">
            <div className="card border-0 shadow-sm sidebar-sticky">
              <div className="card-header bg-white fw-bold">
                <i className="fas fa-list ms-2"></i>محتويات الدورة
              </div>
              <div className="list-group list-group-flush" id="lessonsList">
                {modules.map((m, idx) => (
                  <button 
                    key={m.id}
                    onClick={() => { setCurrentModule(m); setProgressPercent(0); }}
                    className={`list-group-item text-end ${currentModule?.id === m.id ? 'active' : ''}`}>
                    <i className="fas fa-play-circle ms-2 text-muted"></i> {idx + 1}. {m.title}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}

export default CourseDetails;
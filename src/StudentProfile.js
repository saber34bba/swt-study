// src/StudentProfile.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StudentProfile({ studentId, studentFullName, currentUserRole, onBack }) {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isParent = currentUserRole === 'parent'; 

  useEffect(() => {
    axios.get(`http://localhost:5000/api/student/profile/${studentId}`)
      .then(res => {
        setProfileData(res.data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.response?.data?.error || 'فشل في تحميل بيانات الملف الشخصي');
        setLoading(false);
      });
  }, [studentId]);

  if (loading) {
    return (
      <div className="container text-center py-5" style={{ fontFamily: 'Cairo, sans-serif' }}>
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2 text-muted">جاري تحميل الملف الشخصي للطالب ({studentFullName})...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5 text-center" style={{ fontFamily: 'Cairo, sans-serif', direction: 'rtl' }}>
        <div className="alert alert-danger d-inline-block px-5">{error}</div>
        <br />
        <button className="btn btn-primary mt-3" onClick={onBack}>العودة للرئيسية</button>
      </div>
    );
  }

  const { profile, stats } = profileData;

  return (
    <div className="container py-5" style={{ direction: 'rtl', fontFamily: 'Cairo, sans-serif' }}>
      {/* Header Bar */}
      <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div>
          {/* Shows full student name clearly in the header section */}
          <h2 className="fw-bold text-primary mb-1">
            {isParent ? `ملف متابعة الطالب: ${studentFullName}` : `ملفي الشخصي: ${studentFullName}`}
          </h2>
          <p className="text-muted small mb-0">
            {isParent ? "مراقبة الأداء الأكاديمي والتقدم الدراسي للابن" : "تابع أدائك الأكاديمي ومسيرتك التعليمية"}
          </p>
        </div>
        <button className="btn btn-outline-secondary btn-sm px-4" onClick={onBack}>
          <i className="fas fa-arrow-right me-1"></i> عودة
        </button>
      </div>

      <div className="row g-4">
        {/* Right Card: Personal Info */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 text-center p-4">
            <div className="my-3">
              <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center shadow" style={{ width: '80px', height: '80px' }}>
                <i className="fas fa-user-graduate fa-3x"></i>
              </div>
            </div>
            {/* Shows full name inside identity card matrix layout */}
            <h4 className="fw-bold mb-1">{profile.name || studentFullName}</h4>
            <p className="text-muted small mb-3">{profile.email}</p>
            <span className="badge bg-primary-subtle text-primary px-3 py-2 rounded-pill mb-4">حساب طالب</span>

            {!isParent && (
              <div className="bg-light p-3 rounded-3 border text-start">
                <label className="form-label fw-bold text-muted small d-block text-end">رمز متابعة ولي الأمر</label>
                <div className="d-flex align-items-center justify-content-between bg-white p-2 rounded border">
                  <span className="fw-bold text-dark text-monospace select-all">{profile.student_access_code}</span>
                  <i className="fas fa-copy text-muted" style={{ cursor: 'pointer' }} onClick={() => navigator.clipboard.writeText(profile.student_access_code)}></i>
                </div>
                <small className="text-muted d-block text-center mt-2 font-size-xs">قم بتزويد ولي أمرك بهذا الرمز ليربط حسابه بك</small>
              </div>
            )}
          </div>
        </div>

        {/* Left Card: Progress Tracking Analytics */}
        <div className="col-lg-8">
          <div className="row g-3 mb-4">
            <div className="col-sm-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 d-flex flex-row align-items-center justify-content-between">
                <div>
                  <h6 className="text-muted fw-bold mb-1">الاختبارات المجتازة</h6>
                  <h3 className="fw-bold mb-0 text-dark">{stats.quizzesTaken}</h3>
                </div>
                <div className="bg-success-subtle text-success rounded-3 p-3">
                  <i className="fas fa-tasks fa-2x"></i>
                </div>
              </div>
            </div>

            <div className="col-sm-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 d-flex flex-row align-items-center justify-content-between">
                <div>
                  <h6 className="text-muted fw-bold mb-1">الدورات المكتملة</h6>
                  <h3 className="fw-bold mb-0 text-dark">{stats.completedCourses}</h3>
                </div>
                <div className="bg-info-subtle text-info rounded-3 p-3">
                  <i className="fas fa-graduation-cap fa-2x"></i>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-3">معدل التقدم العام في المناهج</h5>
            <div className="progress rounded-pill mb-2" style={{ height: '20px' }}>
              <div 
                className="progress-bar progress-bar-striped progress-bar-animated bg-primary" 
                role="progressbar" 
                style={{ width: `${stats.overallProgress}%` }}
                aria-valuenow={stats.overallProgress} 
                aria-valuemin="0" 
                aria-valuemax="100"
              >
                {stats.overallProgress}%
              </div>
            </div>
            
            <p className="text-muted small mt-2 mb-0">
              {isParent 
                ? "يتم تحديث نسب تقدم الطالب تلقائياً بمجرد إتمامه للمحاور والاختبارات المخصصة." 
                : "واصل العمل الرائع! أنت تحقق تقدماً ممتازاً عبر محاور التعليم المطروحة."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentProfile;
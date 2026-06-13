// src/Login.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Login({ onLoginSuccess, onBackToDashboard, initialShowRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('student');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [modalErrorMessage, setModalErrorMessage] = useState('');
  const [registrationSuccessDetails, setRegistrationSuccessDetails] = useState(null); 

  const [showRegisterModal, setShowRegisterModal] = useState(false);

  useEffect(() => {
    if (initialShowRegister) {
      setShowRegisterModal(true);
    }
  }, [initialShowRegister]);

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    axios.post('http://localhost:5000/api/auth/login', { email, password })
      .then(res => onLoginSuccess(res.data))
      .catch(err => setErrorMessage(err.response?.data?.error || 'البريد الإلكتروني أو كلمة المرور غير صحيحة'));
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setModalErrorMessage('');
    setSuccessMessage('');
    
    axios.post('http://localhost:5000/api/auth/register', {
      name: regName,
      email: regEmail,
      password: regPassword,
      role: regRole
    })
    .then(res => {
      setRegistrationSuccessDetails({
        role: regRole,
        accessCode: res.data.accessCode
      });

      if (regRole === 'student') {
        setSuccessMessage(`تم إنشاء حساب الطالب بنجاح! رمز المتابعة هو: ${res.data.accessCode}`);
      } else {
        setSuccessMessage("تم إنشاء حساب ولي الأمر بنجاح! يمكنك الآن تسجيل الدخول لربط حساب ابنك.");
        setShowRegisterModal(false);
      }
      
      setRegName(''); setRegEmail(''); setRegPassword('');
    })
    .catch(err => {
      setModalErrorMessage(err.response?.data?.error || 'حدث خطأ أثناء معالجة تسجيل الحساب');
    });
  };

  return (
    <div className="container" style={{ direction: 'rtl', fontFamily: 'Cairo, sans-serif' }}>
      <div className="row justify-content-center min-vh-100 align-items-center">
        <div className="col-md-5">
          <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
            <div className="card-body p-5">
              
              <div className="text-center mb-4">
                <i className="fas fa-landmark fa-3x text-primary mb-2"></i>
                <h2 className="fw-bold">Smart Way Tch</h2>
                <p className="text-muted">مرحباً بعودتك! يرجى تسجيل الدخول</p>
              </div>

              {errorMessage && <div className="alert alert-danger text-end py-2 small">{errorMessage}</div>}
              {successMessage && <div className="alert alert-success text-end py-2 small">{successMessage}</div>}

              <form onSubmit={handleLogin}>
                <div className="mb-3 text-end">
                  <label className="form-label fw-bold">البريد الإلكتروني</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="fas fa-envelope"></i></span>
                    <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                </div>
                
                <div className="mb-3 text-end">
                  <label className="form-label fw-bold">كلمة المرور</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="fas fa-lock"></i></span>
                    <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary w-100 py-2 fw-bold mb-2">تسجيل الدخول</button>
                <button type="button" onClick={onBackToDashboard} className="btn btn-outline-secondary w-100 py-1 small">تصفح بدون حساب</button>
              </form>

              <div className="text-center mt-4">
                <p className="text-muted">
                  ليس لديك حساب؟{' '}
                  <button 
                    type="button" 
                    className="btn btn-link p-0 text-primary fw-bold text-decoration-none bg-transparent border-0"
                    onClick={() => { setModalErrorMessage(''); setRegistrationSuccessDetails(null); setShowRegisterModal(true); }}
                  >
                    إنشاء حساب جديد
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showRegisterModal && (
        <>
          <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content rounded-4 text-end">
                <div className="modal-header flex-row-reverse">
                  <h5 className="modal-title fw-bold">إنشاء حساب جديد</h5>
                  <button type="button" className="btn-close ms-0" onClick={() => setShowRegisterModal(false)} aria-label="Close"></button>
                </div>
                <div className="modal-body">
                  
                  {modalErrorMessage && <div className="alert alert-danger text-end py-2 small">{modalErrorMessage}</div>}

                  {registrationSuccessDetails && registrationSuccessDetails.role === 'student' && (
                    <div className="alert alert-success border-0 text-center p-3 mb-3">
                      <h6 className="fw-bold text-success"><i className="fas fa-check-circle me-1"></i> تم إنشاء حساب الطالب بنجاح!</h6>
                      <p className="small text-muted mb-2">يرجى نسخ رمز المتابعة أدناه وإعطائه لولي الأمر ليتمكن من ربط الحساب بمجموعته:</p>
                      <div className="bg-white p-2 rounded border fw-bold text-primary text-center tracking-monospace fs-5 select-all">
                        {registrationSuccessDetails.accessCode}
                      </div>
                      <button type="button" className="btn btn-sm btn-secondary mt-3 px-4" onClick={() => setShowRegisterModal(false)}>إغلاق النافذة</button>
                    </div>
                  )}

                  {!registrationSuccessDetails && (
                    <form onSubmit={handleRegister}>
                      <div className="mb-3">
                        <label className="form-label fw-bold">الاسم الكامل</label>
                        <input type="text" className="form-control" value={regName} onChange={(e) => setRegName(e.target.value)} required placeholder="أدخل اسمك الثلاثي" />
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-bold">البريد الإلكتروني</label>
                        <input type="email" className="form-control" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} required placeholder="example@email.com" />
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-bold">كلمة المرور</label>
                        <input type="password" className="form-control" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required placeholder="كلمة المرور الخاصة بك" />
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-bold">نوع الحساب</label>
                        <select className="form-select" value={regRole} onChange={(e) => setRegRole(e.target.value)}>
                          <option value="student">طالب (Student)</option>
                          <option value="parent">ولي أمر (Parent)</option>
                        </select>
                        <div className="form-text text-muted small mt-1">
                          {regRole === 'student' 
                            ? '💡 عند اختيار طالب، سيتم توليد رمز ربط تلقائي لولي أمرك عند الضغط على تأكيد.' 
                            : '💡 أولياء الأمور لا يملكون رموزاً خاصة بهم؛ ستقوم بإدخال رمز طفلك بعد تسجيل الدخول لتتبعه.'}
                        </div>
                      </div>
                      <button type="submit" className="btn btn-primary w-100 py-2 fw-bold">تأكيد وإنشاء الحساب</button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}

export default Login;
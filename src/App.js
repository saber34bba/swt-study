// src/App.js
import React, { useEffect, useState } from 'react';
import axios from 'axios'; 
import AOS from 'aos';
import 'bootstrap/dist/css/bootstrap.rtl.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import 'aos/dist/aos.css';
import './App.css';

// استيراد المكونات الفرعية
import CourseDetails from './CourseDetails';
import DashboardHome from './DashboardHome';
import Login from './Login';
import StudentProfile from './StudentProfile';
import AdminPanel from './AdminPanel';
import PackagesList from './PackagesList'; 

function App() {
  const [courses, setCourses] = useState([]);
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('الكل');

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [currentModule, setCurrentModule] = useState(null);
  const [quizzes, setQuizzes] = useState([]);

  // إدارة التنقل والهوية (الـ Navbar سيبقى ظاهراً في كل الحالات)
  const [user, setUser] = useState(null);
  // الحالات المتاحة: 'dashboard' | 'login' | 'profile' | 'admin' | 'package_view'
  const [viewMode, setViewMode] = useState('dashboard'); 
  const [openRegisterDirectly, setOpenRegisterDirectly] = useState(false);

  const [parentCodeInput, setParentCodeInput] = useState('');
  const [parentStatusMsg, setParentStatusMsg] = useState('');
  const [linkedChildren, setLinkedChildren] = useState([]);

  // مراقبة حسابات الأبناء لولي الأمر
  const [targetStudentId, setTargetStudentId] = useState(null);
  const [targetStudentName, setTargetStudentName] = useState('');

  // --- حالات إدارة الباقات ---
  const [packages, setPackages] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [packageModalType, setPackageModalType] = useState(''); // '' | 'prompt' | 'success'
  const [packagePromptMsg, setPackagePromptMsg] = useState('');
  const [packageCoursesFilter, setPackageCoursesFilter] = useState(null); 

  // جلب الكورسات من السيرفر
  const fetchCourses = (levelParam = '') => {
    setLoading(true);
    const currentUserId = user ? user.id : 0;
    let url = `http://localhost:5000/api/courses?userId=${currentUserId}`;

    if (levelParam && levelParam !== 'الكل') {
      url += `&level=${encodeURIComponent(levelParam)}`;
    }

    axios.get(url)
      .then(res => { setCourses(res.data); setLoading(false); })
      .catch(err => { console.error("Error loading courses: ", err); setLoading(false); });
  };

  const fetchLinkedChildren = (parentId) => {
    axios.get(`http://localhost:5000/api/parent/children/${parentId}`)
      .then(res => setLinkedChildren(res.data))
      .catch(err => console.error("Error loading children: ", err));
  };

  // جلب الباقات المتاحة والمشتركة
  const fetchPackages = (currentUserId = 0) => {
    axios.get(`http://localhost:5000/api/packages?userId=${currentUserId}`)
      .then(res => setPackages(res.data))
      .catch(err => console.error("Error loading packages: ", err));
  };

  useEffect(() => {
    AOS.init({ duration: 800 });
    fetchCourses(activeFilter);
    fetchPackages(user ? user.id : 0);
    axios.get('http://localhost:5000/api/levels')
      .then(res => setLevels(res.data))
      .catch(err => console.error("Error loading levels: ", err));
  }, [user]);

  // عند الضغط على كورس معين
  const handleCourseClick = (course) => {
    if (course.is_unlocked === 0) {
      setPackageModalType('prompt');
      setSelectedPackage({ title: course.title, price: 'مخصص بالباقة' });
      setPackagePromptMsg(`هذه الدورة مغلقة! للاستفادة من محاور ومحتويات "${course.title}"، يرجى الاشتراك في الباقة الكاملة المخصصة لها بالأسفل.`);
      return;
    }

    setLoading(true);
    setSelectedCourse(course);
    Promise.all([
      axios.get(`http://localhost:5000/api/courses/${course.id}/modules`),
      axios.get(`http://localhost:5000/api/courses/${course.id}/quiz`)
    ])
      .then(([modulesRes, quizRes]) => {
        setModules(modulesRes.data);
        setQuizzes(quizRes.data);
        if (modulesRes.data.length > 0) setCurrentModule(modulesRes.data[0]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  // التحكم الفوري عند الضغط على الباقات
  const handlePackageAction = (pkg) => {
    // 1. إذا لم يكن مسجلاً كطالب
    if (!user || user.role !== 'student') {
      setSelectedPackage(pkg);
      setPackageModalType('prompt');
      setPackagePromptMsg('عذراً! يجب عليك تسجيل الدخول أولاً كطالب لتتمكن من تفعيل واقتناء هذه الباقة التعليمية.');
      return;
    }

    // 2. تفعيل التوجيه الفوري المباشر إذا كانت الباقة ممتلكة مشتراة سابقاً
    if (pkg.is_owned === 1) {
      setSelectedCourse(null);
      setPackageCoursesFilter(pkg);
      setViewMode('package_view'); // الانتقال الفوري لصفحة الباقة المستقلة
      setSelectedPackage(null);
      setPackageModalType('');
      return; 
    }

    // 3. طلب تأكيد الشراء إذا كانت الباقة جديدة
    setSelectedPackage(pkg);
    setPackageModalType('prompt');
    setPackagePromptMsg(`هل ترغب فعلاً في تأكيد الاشتراك وشراء "${pkg.title}" بمبلغ قدره ${pkg.price} دج؟ سيتم فتح جميع المناهج المشمولة على الفور.`);
  };

  const handleConfirmPurchase = () => {
    if (!user || !selectedPackage || !selectedPackage.id) return;

    axios.post('http://localhost:5000/api/packages/purchase', {
      userId: user.id,
      packageId: selectedPackage.id
    })
      .then(res => {
        setPackageModalType('success');
        setPackagePromptMsg(res.data.message);
        fetchPackages(user.id);
        fetchCourses(activeFilter);
      })
      .catch(err => {
        alert(err.response?.data?.error || "فشلت عملية معالجة طلب الاشتراك.");
      });
  };

  // شاشات مستقلة تماماً بناءً على viewMode قبل الرندر الرئيسي لإراحة المتصفح
  if (viewMode === 'login') {
    return (
      <Login
        initialShowRegister={openRegisterDirectly}
        onLoginSuccess={(userData) => {
          setUser(userData);
          if (userData.role === 'admin') {
            setViewMode('admin');
          } else {
            setViewMode('dashboard');
            fetchPackages(userData.id);
            if (userData.role === 'parent') {
              fetchLinkedChildren(userData.id);
            }
          }
        }}
        onBackToDashboard={() => { setViewMode('dashboard'); setOpenRegisterDirectly(false); }}
      />
    );
  }

  if (viewMode === 'profile' && user) {
    return (
      <StudentProfile
        studentId={targetStudentId || user.id}
        studentFullName={targetStudentName || user.name}
        currentUserRole={user.role}
        onBack={() => setViewMode('dashboard')}
      />
    );
  }

  if (viewMode === 'admin' && user && user.role === 'admin') {
    return <AdminPanel onBack={() => setViewMode('dashboard')} />;
  }

  return (
    <>
      {loading && (
        <div className="loading-spinner">
          <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status"></div>
        </div>
      )}

      {/* شريط التنقل العلوي الموحد (Navbar) الذي يظهر دائماً */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white fixed-top shadow-sm">
        <div className="container">
          <span className="navbar-brand fw-bold" style={{ cursor: 'pointer' }} onClick={() => { setSelectedCourse(null); setPackageCoursesFilter(null); setViewMode('dashboard'); }}>
            <i className="fas fa-landmark text-primary me-2"></i>
            <span className="gradient-text">Smart Way Tch</span>
          </span>

          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarMain">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarMain">
            <form className="d-flex mx-auto" style={{ width: '40%' }}>
              <input className="form-control search-bar" type="search" placeholder="ابحث عن دورة تاريخية..." />
              <button className="btn btn-outline-primary" type="submit"><i className="fas fa-search"></i></button>
            </form>

            <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-center gap-2">
              <li className="nav-item">
                <button className="nav-link btn border-0 bg-transparent text-end w-100" onClick={() => { setSelectedCourse(null); setPackageCoursesFilter(null); setViewMode('dashboard'); }}>الرئيسية</button>
              </li>

              <li className="nav-item dropdown">
                <button className="nav-link dropdown-toggle btn border-0 bg-transparent text-end w-100" type="button" onClick={(e) => {
                  const p = e.currentTarget.parentElement;
                  p.classList.toggle('show'); p.querySelector('.dropdown-menu').classList.toggle('show');
                }}>المستويات</button>
                <ul className="dropdown-menu dropdown-menu-end text-end">
                  {levels.map((lvl) => (
                    <li key={lvl}>
                      <button className="dropdown-item text-end py-2" onClick={(e) => {
                        const p = e.currentTarget.closest('.dropdown');
                        p.classList.remove('show'); p.querySelector('.dropdown-menu').classList.remove('show');
                        setSelectedCourse(null); setPackageCoursesFilter(null); setViewMode('dashboard'); setActiveFilter(lvl); fetchCourses(lvl);
                      }}>{lvl}</button>
                    </li>
                  ))}
                  <li><hr className="dropdown-divider" /></li>
                  <li><button className="dropdown-item text-end py-2 fw-bold text-primary" onClick={(e) => {
                    const p = e.currentTarget.closest('.dropdown');
                    p.classList.remove('show'); p.querySelector('.dropdown-menu').classList.remove('show');
                    setSelectedCourse(null); setPackageCoursesFilter(null); setViewMode('dashboard'); setActiveFilter('الكل'); fetchCourses();
                  }}>عرض الكل</button></li>
                </ul>
              </li>

              {user ? (
                <li className="nav-item d-flex align-items-center gap-2">
                  <div className="text-end">
                    <span className="badge bg-primary-subtle text-primary p-2">
                      <i className="fas fa-user me-1"></i> {user.name} ({user.role === 'student' ? 'طالب' : user.role === 'admin' ? 'مدير النظام' : 'ولي أمر'})
                    </span>
                    {user.role === 'student' && <div className="text-muted" style={{ fontSize: '10px' }}>رمز المتابعة: {user.student_access_code}</div>}
                  </div>

                  {user.role === 'admin' && (
                    <button className="btn btn-sm btn-warning fw-bold text-white" onClick={() => setViewMode('admin')}>
                      <i className="fas fa-tools me-1"></i> لوحة التحكم
                    </button>
                  )}

                  {user.role === 'student' && (
                    <button className="btn btn-sm btn-primary" onClick={() => { setTargetStudentId(user.id); setTargetStudentName(user.name); setViewMode('profile'); }}>
                      <i className="fas fa-id-card me-1"></i> ملفي الشخصي
                    </button>
                  )}

                  <button className="btn btn-sm btn-outline-danger" onClick={() => { setUser(null); setViewMode('dashboard'); setPackageCoursesFilter(null); setSelectedCourse(null); setTargetStudentId(null); setTargetStudentName(''); setLinkedChildren([]); }}>خروج</button>
                </li>
              ) : (
                <>
                  <li className="nav-item">
                    <button className="btn btn-outline-primary me-2" onClick={() => { setOpenRegisterDirectly(false); setViewMode('login'); }}>تسجيل الدخول</button>
                  </li>
                  <li className="nav-item">
                    <button className="btn btn-primary" onClick={() => { setOpenRegisterDirectly(true); setViewMode('login'); }}>إنشاء حساب</button>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>

      {/* محتوى الصفحات الديناميكي */}
      <main style={{ marginTop: '80px' }}>
        
        {/* فضاء أولياء الأمور (يظهر فقط في لوحة التحكم الرئيسية للأب) */}
        {user && user.role === 'parent' && viewMode === 'dashboard' && !selectedCourse && (
          <div className="container mt-4" dir="rtl">
            <div className="card border-0 shadow rounded-4 overflow-hidden">
              <div className="bg-primary text-white p-4">
                <h4 className="fw-bold mb-1"><i className="fas fa-user-shield ms-2"></i>فضاء أولياء الأمور</h4>
                <p className="mb-0 opacity-75">متابعة التقدم الدراسي للأبناء وإدارة الحسابات المرتبطة</p>
              </div>
              <div className="p-4">
                <div className="card border-0 bg-light rounded-4 mb-4">
                  <div className="card-body">
                    <h6 className="fw-bold mb-3"><i className="fas fa-link text-primary ms-2"></i>ربط حساب ابن جديد</h6>
                    <div className="input-group">
                      <button className="btn btn-primary px-4 fw-bold" onClick={() => {
                        axios.post('http://localhost:5000/api/parent/link', { parentId: user.id, childAccessCode: parentCodeInput })
                        .then(res => { setParentStatusMsg(res.data.message); setParentCodeInput(''); fetchLinkedChildren(user.id); })
                        .catch(err => setParentStatusMsg(err.response?.data?.error || 'حدث خطأ'));
                      }}>ربط الحساب</button>
                      <input type="text" className="form-control text-center fw-bold" placeholder="مثال: EDU-A1B2C3" value={parentCodeInput} onChange={(e) => setParentCodeInput(e.target.value.toUpperCase())} />
                    </div>
                    {parentStatusMsg && <div className="alert alert-info mt-3 mb-0">{parentStatusMsg}</div>}
                  </div>
                </div>
                <div className="row g-4">
                  {linkedChildren.map((child) => (
                    <div className="col-lg-4 col-md-6" key={child.id}>
                      <div className="card border-0 shadow-sm rounded-4 p-3 text-center">
                        <h5 className="fw-bold">{child.name}</h5>
                        <button className="btn btn-primary btn-sm w-100 mt-2" onClick={() => { setTargetStudentId(child.id); setTargetStudentName(child.name); setViewMode('profile'); }}>عرض التقدم الدراسي</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* الفصل الحقيقي والكامل للمحتوى بناءً على الـ viewMode و المنهج المختار */}
        {selectedCourse ? (
          <CourseDetails
            selectedCourse={selectedCourse}
            modules={modules}
            currentModule={currentModule}
            setCurrentModule={setCurrentModule}
            quizzes={quizzes}
            onBack={() => {
              if (viewMode === 'package_view') {
                setViewMode('package_view');
              } else {
                setViewMode('dashboard');
              }
              setSelectedCourse(null);
            }}
          />
        ) : (
          <>
            {/* الشاشة رقم 1: صفحة الباقة المستقلة تماماً (تظهر عند الضغط على الباقة المملوكة) */}
            {viewMode === 'package_view' && packageCoursesFilter ? (
              <div className="container mt-4" dir="rtl" data-aos="fade-up">
                <div className="d-flex justify-content-between align-items-center mb-4 bg-light p-4 rounded-4 shadow-sm border-start border-success border-5">
                  <div>
                    <span className="badge bg-success mb-2 px-3 py-1 fs-6">باقة مفتوحة ممتلكة</span>
                    <h3 className="fw-bold text-dark mb-1">{packageCoursesFilter.title}</h3>
                    <p className="text-muted small mb-0">{packageCoursesFilter.description || "استعرض الدروس الحصرية المتاحة لك ضمن هذا الاشتراك."}</p>
                  </div>
                  <button className="btn btn-outline-secondary fw-bold rounded-3 px-4 py-2" onClick={() => { setPackageCoursesFilter(null); setViewMode('dashboard'); }}>
                    <i className="fas fa-arrow-left ms-2"></i> العودة للرئيسية ومطالعة باقي الباقات
                  </button>
                </div>

                <div className="bg-white p-4 rounded-4 shadow-sm border">
                  <h5 className="fw-bold text-secondary mb-4"><i className="fas fa-book-reader text-primary ms-2"></i>المناهج التعليمية المفتوحة لك الآن:</h5>
                  
                  {/* هنا نعرض الكورسات المفتوحة فقط دون أن تظهر الصفحة الرئيسية أو قائمة الباقات بالأسفل */}
                  <DashboardHome
                    courses={courses.filter(c => c.is_unlocked === 1)} 
                    levels={levels}
                    activeFilter={activeFilter}
                    setActiveFilter={setActiveFilter}
                    fetchCourses={fetchCourses}
                    onCourseClick={handleCourseClick}
                  />
                </div>
              </div>
            ) : (
              /* الشاشة رقم 2: الصفحة الرئيسية العادية بكامل محتوياتها وباقاتها الافتراضية */
              <div data-aos="fade-up">
                <DashboardHome
                  courses={courses}
                  levels={levels}
                  activeFilter={activeFilter}
                  setActiveFilter={setActiveFilter}
                  fetchCourses={fetchCourses}
                  onCourseClick={handleCourseClick}
                />
                
                <PackagesList 
                  packages={packages} 
                  handlePackageAction={handlePackageAction} 
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* المودال العالمي الخاص بعمليات الشراء والتأكيد فقط */}
      {selectedPackage && packageModalType && (
        <>
          <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(3px)' }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 rounded-4 shadow-lg text-end" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <div className="modal-header flex-row-reverse border-0 bg-light rounded-top-4 py-3">
                  <h5 className="modal-title fw-bold text-primary"><i className="fas fa-shopping-bag ms-2"></i>بوابة الاشتراك والتفعيل</h5>
                  <button type="button" className="btn-close ms-0 me-auto" onClick={() => { setSelectedPackage(null); setPackageModalType(''); }}></button>
                </div>
                <div className="modal-body p-4 text-center">

                  {packageModalType === 'prompt' && (
                    <>
                      <div className="text-warning mb-3"><i className="fas fa-exclamation-circle fa-3x"></i></div>
                      <p className="text-dark fw-semibold mb-4 fs-5">{packagePromptMsg}</p>
                      {user && user.role === 'student' && selectedPackage.id ? (
                        <div className="d-flex gap-2 justify-content-center">
                          <button className="btn btn-success px-4 fw-bold" onClick={handleConfirmPurchase}>تأكيد الدفع والتفعيل</button>
                          <button className="btn btn-light border px-4" onClick={() => { setSelectedPackage(null); setPackageModalType(''); }}>إلغاء الطلب</button>
                        </div>
                      ) : (
                        <button className="btn btn-primary px-5 fw-bold rounded-pill" onClick={() => { setSelectedPackage(null); setPackageModalType(''); }}>مفهوم</button>
                      )}
                    </>
                  )}

                  {packageModalType === 'success' && (
                    <>
                      <div className="text-success mb-3"><i className="fas fa-check-circle fa-3x"></i></div>
                      <h4 className="fw-bold text-success mb-1">تمت العملية بنجاح!</h4>
                      <p className="text-dark mb-4 small">{packagePromptMsg}</p>
                      <button className="btn btn-primary px-5 rounded-pill fw-bold" onClick={() => { 
                          setSelectedCourse(null); 
                          setPackageCoursesFilter(selectedPackage); 
                          setViewMode('package_view'); // توجيه مباشر بعد نجاح الشراء
                          setSelectedPackage(null); 
                          setPackageModalType(''); 
                      }}>
                        ابدأ استعراض الدروس فوراً
                      </button>
                    </>
                  )}

                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}

      {/* الفوتر الثابت في نهاية الموقع */}
      <footer className="bg-dark text-white pt-5 pb-4 mt-5">
        <div className="container text-center text-white-50 small">
          © 2026 Smart Way Tch - جميع الحقوق محفوظة للبرنامج التعليمي.
        </div>
      </footer>
    </>
  );
}

export default App;
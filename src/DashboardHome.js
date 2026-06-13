// src/DashboardHome.js
import React from 'react';

function DashboardHome({ courses, levels, activeFilter, setActiveFilter, fetchCourses, onCourseClick }) {
  return (
    <>
      {/* Hero Header Area */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6" data-aos="fade-right">
              <h1 className="display-3 fw-bold mb-4">تعلم التاريخ <span className="gradient-text">بطريقة تفاعلية</span></h1>
              <p className="lead text-muted mb-4">استكشف أعظم لحظات التاريخ من خلال دروس تفاعلية، فيديوهات شيقة، وتمارين ممتعة. انضم إلى آلاف الطلاب الذين يكتشفون الماضي بطريقة جديدة.</p>
              <button onClick={() => { setActiveFilter('الكل'); fetchCourses(); }} className="btn btn-primary btn-lg px-4 py-3 me-3 shadow-sm">
                <i className="fas fa-play me-2"></i>ابدأ الآن
              </button>
              <a href="#" className="btn btn-outline-secondary btn-lg px-4 py-3">
                <i className="fas fa-info-circle me-2"></i>اعرف المزيد
              </a>
            </div>
            <div className="col-lg-6" data-aos="fade-left">
              <img src="https://picsum.photos/600/400?random=1" alt="التعليم" className="img-fluid rounded-4 shadow-lg" />
            </div>
          </div>
        </div>
      </section>

      {/* Refactored Section: Levels Database Table Explorer */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="text-center mb-4">
            <h2 className="fw-bold">المستويات التعليمية المتوفرة</h2>
            <p className="text-muted">جدول تفاعلي للمراحل الدراسية المسجلة حالياً في قاعدة البيانات</p>
          </div>
          
          <div className="card border-0 shadow-sm overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 text-end">
                <thead className="table-primary text-white">
                  <tr>
                    <th scope="col" style={{ width: '10%' }}>#</th>
                    <th scope="col" style={{ width: '45%' }}>المستوى الدراسي</th>
                    <th scope="col" style={{ width: '25%' }}>حالة المحتوى</th>
                    <th scope="col" style={{ width: '20%' }} className="text-center">إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {levels.map((lvl, index) => (
                    <tr key={lvl} style={{ cursor: 'pointer' }} onClick={() => { setActiveFilter(lvl); fetchCourses(lvl); }}>
                      <td className="fw-bold text-secondary">{index + 1}</td>
                      <td>
                        <div className="d-flex align-items-center justify-content-start gap-3 flex-row-reverse">
                          <span className="fw-bold">{lvl}</span>
                          <div className="bg-light p-2 rounded-circle text-primary d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                            <i className={`fas ${index % 2 === 0 ? 'fa-graduation-cap' : 'fa-university'}`}></i>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill small">
                          <i className="fas fa-check me-1"></i> متاح حالياً
                        </span>
                      </td>
                      <td className="text-center">
                        <button className="btn btn-sm btn-outline-primary px-3">
                          تصفح المواد <i className="fas fa-arrow-left ms-1 small"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {levels.length === 0 && (
                    <tr>
                      <td colSpan="4" className="text-center py-4 text-muted">جاري تحميل المستويات من قاعدة البيانات...</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Grid of Dynamic Course Cards */}
      <section className="py-5" id="featuredCourses">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="fw-bold">أشهر الدورات ({activeFilter})</h2>
          </div>
          <div className="row g-4">
            {courses.map(course => (
              <div className="col-md-4" key={course.id} data-aos="fade-up" style={{ cursor: 'pointer' }} onClick={() => onCourseClick(course)}>
                <div className="course-card shadow-sm h-100">
                  <img src={course.image_url} className="course-img" alt={course.title} />
                  <div className="card-body p-4">
                    <span className="badge bg-light text-primary mb-2">{course.level}</span>
                    <h5 className="fw-bold mb-2">{course.title}</h5>
                    <p className="text-muted small">{course.description}</p>
                    <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                      <div className="rating">
                        <i className="fas fa-star me-1 text-warning"></i>
                        <span>{course.rating}</span>
                      </div>
                      <div className="price">{course.price > 0 ? `${course.price} دج` : 'مجاني'}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {courses.length === 0 && (
              <div className="col-100 text-center py-5 text-muted">لا توجد دورات مضافة تحت هذا الفلتر حالياً.</div>
            )}
          </div>
        </div>
      </section>

      {/* Metric Counters Section */}
      <section className="py-5 bg-primary text-white">
        <div className="container">
          <div className="row text-center g-4">
            <div className="col-md-3"><h3 className="display-4 fw-bold">50+</h3><p>دورة تعليمية</p></div>
            <div className="col-md-3"><h3 className="display-4 fw-bold">10K+</h3><p>طالب مسجل</p></div>
            <div className="col-md-3"><h3 className="display-4 fw-bold">200+</h3><p>مدرس متخصص</p></div>
            <div className="col-md-3"><h3 className="display-4 fw-bold">4.8</h3><p>تقييم الطلاب</p></div>
          </div>
        </div>
      </section>
    </>
  );
}

export default DashboardHome;
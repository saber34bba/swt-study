// src/PackagesList.js
import React from 'react';

function PackagesList({ packages, handlePackageAction }) {
  if (!packages || packages.length === 0) return null;

  return (
    <div className="container mt-5 text-end" style={{ direction: 'rtl', fontFamily: 'Cairo, sans-serif' }}>
      <div className="border-bottom pb-2 mb-4 pt-3">
        <h3 className="fw-bold text-dark mb-1">
          <i className="fas fa-cubes text-primary ms-2"></i>
          باقات المناهج والامتحانات المتكاملة
        </h3>
        <p className="text-muted small">
          اشترك في حزم المناهج الكاملة لتوفير الجهد والحصول على وصول موحد لكافة المراجع
        </p>
      </div>

      <div className="row g-4 mb-5">
        {packages.map((pkg) => (
          <div className="col-lg-6" key={pkg.id}>
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden position-relative bg-white h-100 border-top border-primary border-3">
              {pkg.is_owned === 1 && (
                <span className="position-absolute top-0 start-0 bg-success text-white px-3 py-1 m-3 rounded-pill small fw-bold z-3 shadow-sm">
                  <i className="fas fa-check-circle me-1"></i> باقة ممتلكة مسبقاً
                </span>
              )}
              <div className="row g-0 h-100">
                <div className="col-sm-4 bg-light position-relative" style={{ minHeight: '160px' }}>
                  <img 
                    src={pkg.image_url || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa'} 
                    className="w-100 h-100 object-fit-cover" 
                    alt={pkg.title} 
                  />
                </div>
                <div className="col-sm-8 d-flex flex-column justify-content-between p-4">
                  <div>
                    <h5 className="fw-bold text-dark mb-1">{pkg.title}</h5>
                    <p className="text-muted small mb-3 text-truncate-2">{pkg.description}</p>

                    <div className="d-flex flex-wrap gap-2 mb-3 bg-light p-2 rounded-3 text-center justify-content-around">
                      <div className="px-2">
                        <span className="text-primary fw-bold d-block fs-6">{pkg.total_modules || 0}</span>
                        <small className="text-muted" style={{ fontSize: '11px' }}>
                          <i className="fas fa-layer-group text-primary ms-1"></i>محاور
                        </small>
                      </div>
                      <div className="vr text-black-50"></div>
                      <div className="px-2">
                        <span className="text-success fw-bold d-block fs-6">{pkg.total_videos || 0}</span>
                        <small className="text-muted" style={{ fontSize: '11px' }}>
                          <i className="fas fa-video text-success ms-1"></i>فيديو
                        </small>
                      </div>
                      <div className="vr text-black-50"></div>
                      <div className="px-2">
                        <span className="text-danger fw-bold d-block fs-6">{pkg.total_quizzes || 0}</span>
                        <small className="text-muted" style={{ fontSize: '11px' }}>
                          <i className="fas fa-tasks text-danger ms-1"></i>اختبارات
                        </small>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top">
                    <div>
                      <span className="text-muted small d-block" style={{ fontSize: '11px' }}>السعر الإجمالي</span>
                      <span className="fw-bold text-success fs-5">{pkg.price} دج</span>
                    </div>
                    <button
                      className={`btn rounded-pill px-4 btn-sm fw-bold ${pkg.is_owned === 1 ? 'btn-outline-success' : 'btn-primary'}`}
                      onClick={() => handlePackageAction(pkg)}
                    >
                      {pkg.is_owned === 1 ? 'عرض التفاصيل والوصول' : 'شراء واشتراك فوري'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PackagesList;
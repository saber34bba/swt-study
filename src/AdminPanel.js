// src/AdminPanel.js
import React, { useEffect, useState } from "react";
import axios from "axios";

function AdminPanel({ onBack }) {
  const [courses, setCourses] = useState([]);
  const [packages, setPackages] = useState([]);
  const [dbLevels, setDbLevels] = useState([]);
  
  // Sidebar Navigation Control Active State
  const [activeTab, setActiveTab] = useState("quiz-creator");

  // Form Management States (تم تغيير القيمة الابتدائية للملفات لتصبح null)
  const [pack, setPack] = useState({ title: "", description: "", price: "", image_file: null });
  const [course, setCourse] = useState({ title: "", description: "", level: "", image_file: null });
  const [mapping, setMapping] = useState({ packageId: "", courseId: "" });
  const [moduleData, setModuleData] = useState({ course_id: "", title: "", youtube_video_id: "", pdf_file: null, sort_order: 1 });
  const [newLevelName, setNewLevelName] = useState(""); // State for structural additions

  // Bulk Quiz States
  const [targetCourseId, setTargetCourseId] = useState("");
  const [bulkQuestions, setBulkQuestions] = useState([
    { question_text: "", option_a: "", option_b: "", option_c: "", correct_option: "A" }
  ]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [cRes, pRes, lRes] = await Promise.all([
        axios.get("http://localhost:5000/api/admin/courses"),
        axios.get("http://localhost:5000/api/packages?userId=0"),
        axios.get("http://localhost:5000/api/levels")
      ]);
      setCourses(cRes.data);
      setPackages(pRes.data);
      setDbLevels(lRes.data);
    } catch (err) {
      console.error("Error loading administrative system data: ", err);
    }
  };

  const addQuestionRow = () => {
    setBulkQuestions([
      ...bulkQuestions,
      { question_text: "", option_a: "", option_b: "", option_c: "", correct_option: "A" }
    ]);
  };

  const handleQuestionChange = (index, field, value) => {
    const updated = [...bulkQuestions];
    updated[index][field] = value;
    setBulkQuestions(updated);
  };

  const removeQuestionRow = (index) => {
    if (bulkQuestions.length === 1) return;
    setBulkQuestions(bulkQuestions.filter((_, i) => i !== index));
  };

  const handleBulkQuizSubmit = async () => {
    if (!targetCourseId) {
      alert("يرجى اختيار الدورة التعليمية أولاً لتخصيص الاختبار!");
      return;
    }

    for (let q of bulkQuestions) {
      if (!q.question_text.trim() || !q.option_a.trim() || !q.option_b.trim() || !q.option_c.trim()) {
        alert("تنبيه: يرجى ملء نص السؤال وجميع الخيارات الثلاثة لكل الحقول المدرجة.");
        return;
      }
    }

    try {
      await axios.post("http://localhost:5000/api/admin/quizzes/bulk", {
        course_id: parseInt(targetCourseId),
        questions: bulkQuestions
      });
      alert("🎉 تم حفظ جميع الأسئلة بنجاح في قاعدة البيانات!");
      setBulkQuestions([{ question_text: "", option_a: "", option_b: "", option_c: "", correct_option: "A" }]);
    } catch (err) {
      alert("فشل في معالجة طلب الحفظ الجماعي.");
    }
  };

  const handleAddLevelSubmit = async () => {
    if (!newLevelName.trim()) {
      alert("يرجى كتابة اسم المستوى الدراسي أولاً!");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/admin/levels", { name: newLevelName });
      alert("🚀 تم تسجيل المستوى الدراسي الجديد بنجاح!");
      setNewLevelName("");
      loadData(); // Sync options instantly
    } catch (err) {
      alert(err.response?.data?.error || "حدث خطأ أثناء إضافة المستوى التعليمي");
    }
  };

  return (
    <div className="d-flex" style={{ direction: 'rtl', fontFamily: 'Cairo, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
      
      {/* ================= STICKY RIGHT SIDEBAR CONTROL ================= */}
      <div className="bg-white border-start shadow-sm d-flex flex-column justify-content-between p-3" style={{ width: '280px', minWidth: '280px', position: 'sticky', top: 0, height: '100vh' }}>
        <div>
          {/* Workspace Branding */}
          <div className="d-flex align-items-center gap-3 p-2 mb-4 border-bottom pb-3">
            <div className="bg-primary-subtle text-primary rounded-3 px-3 py-2 fs-4 fw-black shadow-sm">
              <i className="fas fa-toolbox"></i>
            </div>
            <div>
              <h5 className="fw-extrabold m-0 text-dark" style={{ fontWeight: 800 }}>لوحة الإشراف</h5>
              <small className="text-muted fs-7">إدارة الأنظمة والمحور التعليمي</small>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="nav nav-pills flex-column gap-2 text-end">
            <button 
              className={`nav-link w-100 py-3 px-3 fw-bold d-flex align-items-center gap-3 border-0 transition-all text-end ${activeTab === 'quiz-creator' ? 'bg-success text-white shadow-sm' : 'bg-transparent text-secondary hover-bg-light'}`}
              onClick={() => setActiveTab('quiz-creator')}
            >
              <i className="fas fa-laptop-code fs-5"></i> منشئ الاختبارات الذكي
            </button>

            <button 
              className={`nav-link w-100 py-3 px-3 fw-bold d-flex align-items-center gap-3 border-0 transition-all text-end ${activeTab === 'add-package' ? 'bg-primary text-white shadow-sm' : 'bg-transparent text-secondary hover-bg-light'}`}
              onClick={() => setActiveTab('add-package')}
            >
              <i className="fas fa-layer-group fs-5"></i> إنشاء حزم البيع والباقات
            </button>

            <button 
              className={`nav-link w-100 py-3 px-3 fw-bold d-flex align-items-center gap-3 border-0 transition-all text-end ${activeTab === 'add-course' ? 'bg-indigo text-white shadow-sm' : 'bg-transparent text-secondary hover-bg-light'}`}
              style={activeTab === 'add-course' ? { backgroundColor: '#4f46e5', color: '#fff' } : {}}
              onClick={() => setActiveTab('add-course')}
            >
              <i className="fas fa-graduation-cap fs-5"></i> تأسيس الدورات والمناهج
            </button>

            <button 
              className={`nav-link w-100 py-3 px-3 fw-bold d-flex align-items-center gap-3 border-0 transition-all text-end ${activeTab === 'structural-linker' ? 'bg-info text-white shadow-sm' : 'bg-transparent text-secondary hover-bg-light'}`}
              onClick={() => setActiveTab('structural-linker')}
            >
              <i className="fas fa-bezier-curve fs-5"></i> ربط هيكلة التضمين
            </button>

            <button 
              className={`nav-link w-100 py-3 px-3 fw-bold d-flex align-items-center gap-3 border-0 transition-all text-end ${activeTab === 'add-module' ? 'bg-warning text-white shadow-sm' : 'bg-transparent text-secondary hover-bg-light'}`}
              onClick={() => setActiveTab('add-module')}
            >
              <i className="fas fa-folder-plus fs-5"></i> تشييد المحاور التعليمية
            </button>

            {/* NEW ADD LEVEL SIDEBAR TAB ELEMENT */}
            <button 
              className={`nav-link w-100 py-3 px-3 fw-bold d-flex align-items-center gap-3 border-0 transition-all text-end ${activeTab === 'add-level' ? 'bg-dark text-white shadow-sm' : 'bg-transparent text-secondary hover-bg-light'}`}
              onClick={() => setActiveTab('add-level')}
            >
              <i className="fas fa-sliders-h fs-5"></i> إضافة مستويات دراسية
            </button>
          </div>
        </div>

        <div className="border-top pt-3">
          <button className="btn btn-outline-danger w-100 py-2.5 fw-bold rounded-3 d-flex align-items-center justify-content-center gap-2 border-2" onClick={onBack}>
            <i className="fas fa-sign-out-alt"></i> العودة للرئيسية
          </button>
        </div>
      </div>

      {/* ================= MAIN DYNAMIC CONTENT WORKSPACE AREA ================= */}
      <div className="flex-grow-1 p-4 overflow-auto" style={{ height: '100vh', textAlign: 'right' }}>
        
        {/* VIEW 1: ADVANCED BULK QUIZ CREATOR */}
        {activeTab === "quiz-creator" && (
          <div className="card shadow-sm border-0 rounded-4 p-4 bg-white min-h-100 d-flex flex-column animate__animated animate__fadeIn">
            <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
              <div>
                <h3 className="fw-extrabold text-success m-0 d-flex align-items-center gap-2" style={{ fontWeight: 800 }}>
                  <i className="fas fa-laptop-code"></i> منشئ الاختبارات الذكي
                </h3>
                <p className="text-muted small mb-0 mt-1 fs-6">صناعة وتغذية الأسئلة المتعددة في دفعة واحدة بشكل متناسق مع المنهج المحدد</p>
              </div>
              <button className="btn btn-success px-4 py-2.5 rounded-3 fw-bold shadow-sm d-flex align-items-center gap-2" onClick={addQuestionRow}>
                <i className="fas fa-plus"></i> إضافة سؤال جديد
              </button>
            </div>

            <div className="mb-4 bg-light p-4 rounded-4 border border-dashed border-success">
              <label className="fw-bold text-secondary mb-2 small d-flex align-items-center gap-1">
                <i className="fas fa-bookmark text-success"></i> حدد الدورة المستهدفة للأسئلة المرفقة:
              </label>
              <select className="form-select form-select-lg border-2 border-success-subtle rounded-3 fw-semibold text-dark fs-6" value={targetCourseId} onChange={(e) => setTargetCourseId(e.target.value)}>
                <option value="">-- اضغط هنا لاختيار المسار الدراسي أو المنهج المستهدف --</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title} ({c.level})</option>
                ))}
              </select>
            </div>

            <div className="pe-1 flex-grow-1" style={{ maxHeight: "calc(100vh - 380px)", overflowY: "auto" }}>
              {bulkQuestions.map((q, index) => (
                <div key={index} className="card p-4 mb-4 bg-light border-0 border-start border-4 border-success rounded-4 position-relative shadow-none">
                  <div className="position-absolute top-0 left-0 mt-3 ms-3" style={{ left: '15px' }}>
                    <button type="button" className="btn btn-sm btn-light border text-danger rounded-circle p-2 shadow-sm" onClick={() => removeQuestionRow(index)}>
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </div>
                  
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <span className="badge bg-success px-3 py-2 rounded-3 fw-bold fs-6">السؤال الموجه رقم {index + 1}</span>
                  </div>

                  <div className="mb-3">
                    <input
                      className="form-control border-0 p-3 bg-white rounded-3 shadow-sm"
                      placeholder="اكتب هنا نص السؤال المطروح بصورة واضحة..."
                      value={q.question_text}
                      onChange={(e) => handleQuestionChange(index, "question_text", e.target.value)}
                    />
                  </div>

                  <div className="row g-3">
                    <div className="col-md-4">
                      <div className="input-group bg-white rounded-3 shadow-sm overflow-hidden border-0">
                        <span className="input-group-text bg-primary text-white border-0 fw-bold px-3">A</span>
                        <input className="form-control border-0 p-2.5" placeholder="الخيار الأول المتاح للطلاب" value={q.option_a} onChange={(e) => handleQuestionChange(index, "option_a", e.target.value)} />
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="input-group bg-white rounded-3 shadow-sm overflow-hidden border-0">
                        <span className="input-group-text bg-primary text-white border-0 fw-bold px-3">B</span>
                        <input className="form-control border-0 p-2.5" placeholder="الخيار الثاني المتاح للطلاب" value={q.option_b} onChange={(e) => handleQuestionChange(index, "option_b", e.target.value)} />
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="input-group bg-white rounded-3 shadow-sm overflow-hidden border-0">
                        <span className="input-group-text bg-primary text-white border-0 fw-bold px-3">C</span>
                        <input className="form-control border-0 p-2.5" placeholder="الخيار الثالث المتاح للطلاب" value={q.option_c} onChange={(e) => handleQuestionChange(index, "option_c", e.target.value)} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-top border-2 border-white d-flex align-items-center gap-3">
                    <span className="text-dark small fw-bold">
                      <i className="fas fa-check-double text-success"></i> مفتاح الجواب الصحيح المستهدف:
                    </span>
                    <div className="btn-group shadow-sm rounded-3 overflow-hidden">
                      {['A', 'B', 'C'].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className={`btn px-4 py-2 fw-bold border-0 ${q.correct_option === opt ? 'btn-success text-white' : 'btn-white text-muted bg-white'}`}
                          onClick={() => handleQuestionChange(index, "correct_option", opt)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button className="btn btn-success w-100 fw-bold mt-4 py-3 rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2 fs-5" onClick={handleBulkQuizSubmit}>
              <i className="fas fa-cloud-upload-alt"></i> حفظ وترحيل بنك الأسئلة بالكامل إلى الخادم المحلي ({bulkQuestions.length})
            </button>
          </div>
        )}

        {/* VIEW 2: ADD PACKAGE */}
        {activeTab === "add-package" && (
          <div className="card shadow-sm border-0 rounded-4 p-4 bg-white animate__animated animate__fadeIn">
            <h3 className="fw-black text-primary mb-2 d-flex align-items-center gap-2 border-bottom pb-3" style={{ fontWeight: 800 }}>
              <i className="fas fa-layer-group"></i> إنشاء حزمة وباقة بيع متكاملة
            </h3>
            <p className="text-muted small mb-4 mt-1 fs-6">قم بإنشاء وتأسيس الباقات التسويقية والتعليمية التي تجمع مسارات ومواد متعددة</p>
            
            <div className="row g-4">
              <div className="col-md-6">
                <label className="fw-bold text-secondary mb-2 small">عنوان الباقة المنهجية:</label>
                <input className="form-control bg-light border-0 p-3 rounded-3" placeholder="مثال: باقة العلوم التاريخية الكاملة" value={pack.title} onChange={(e) => setPack({ ...pack, title: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="fw-bold text-secondary mb-2 small">رسوم الدخول وتكلفة التفعيل الإجمالية:</label>
                <div className="input-group bg-light rounded-3 overflow-hidden border-0">
                  <input type="number" className="form-control bg-light border-0 p-3" placeholder="قيمة الاشتراك" value={pack.price} onChange={(e) => setPack({ ...pack, price: e.target.value })} />
                  <span className="input-group-text bg-secondary-subtle border-0 fw-bold text-muted px-4">دج</span>
                </div>
              </div>
              
              {/* تعديل حقل غلاف الباقة ليصبح رفع ملف صورة حقيقي */}
              <div className="col-12">
                <label className="fw-bold text-secondary mb-2 small"><i className="fas fa-image text-primary me-1"></i> تحميل صورة غلاف الباقة من جهازك:</label>
                <input type="file" accept="image/*" className="form-control bg-light border-0 p-3 rounded-3" onChange={(e) => setPack({ ...pack, image_file: e.target.files[0] })} />
              </div>

              <div className="col-12">
                <label className="fw-bold text-secondary mb-2 small">نبذة تعريفية شاملة عن المقررات والخدمات المدمجة:</label>
                <textarea className="form-control bg-light border-0 p-3 rounded-3" rows="4" placeholder="اكتب وصفًا تسويقيًا لمحتوى هذه الحزمة..." value={pack.description} onChange={(e) => setPack({ ...pack, description: e.target.value })} />
              </div>
            </div>
            <div className="d-flex justify-content-start mt-4 border-top pt-3">
              <button className="btn btn-primary px-5 py-3 fw-bold rounded-3 shadow" onClick={async () => {
                try {
                  // استخدام FormData لشحن وتمرير الملفات الثنائية
                  const formData = new FormData();
                  formData.append("title", pack.title);
                  formData.append("price", parseFloat(pack.price));
                  formData.append("description", pack.description);
                  if (pack.image_file) {
                    formData.append("image", pack.image_file);
                  }

                  await axios.post("http://localhost:5000/api/admin/packages", formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                  });

                  alert("تم تدوين الباقة المحدثة مع الصورة بنجاح");
                  setPack({ title: "", description: "", price: "", image_file: null });
                  loadData();
                } catch (err) { alert("فشلت خطوة إضافة الباقة وتجهيز غلافها"); }
              }}>تأكيد حفظ الحزمة المقررة</button>
            </div>
          </div>
        )}

        {/* VIEW 3: ADD COURSE */}
        {activeTab === "add-course" && (
          <div className="card shadow-sm border-0 rounded-4 p-4 bg-white animate__animated animate__fadeIn">
            <h3 className="fw-black mb-2 d-flex align-items-center gap-2 border-bottom pb-3" style={{ color: '#4f46e5', fontWeight: 800 }}>
              <i className="fas fa-graduation-cap"></i> تدوين وتأسيس دورة منهجية جديدة
            </h3>
            <p className="text-muted small mb-4 mt-1 fs-6">قم بتسجيل وتجهيز المادة الأساسية وإسنادها إلى المستوى الدراسي الصحيح قبل تعبئة المحاضرات</p>

            <div className="row g-4">
              <div className="col-md-6">
                <label className="fw-bold text-secondary mb-2 small">اسم المادة أو المقرر المنهجي:</label>
                <input className="form-control bg-light border-0 p-3 rounded-3" placeholder="أدخل اسم المادة التعليمية الجديدة" value={course.title} onChange={(e) => setCourse({ ...course, title: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="fw-bold text-secondary mb-2 small">إسناد وتعيين المستوى التعليمي:</label>
                <select className="form-select border-0 bg-light p-3 rounded-3 text-dark fw-medium" style={{ height: '56px' }} value={course.level} onChange={(e) => setCourse({ ...course, level: e.target.value })}>
                  <option value="">-- إسناد وتوجيه للمستوى المستهدف --</option>
                  {dbLevels.map((lvl) => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>
              </div>

              {/* تعديل حقل صورة المنهج ليصبح رفع ملف صورة حقيقي */}
              <div className="col-12">
                <label className="fw-bold text-secondary mb-2 small"><i className="fas fa-image text-indigo me-1"></i> تحميل صورة غلاف الدورة المنهجية:</label>
                <input type="file" accept="image/*" className="form-control bg-light border-0 p-3 rounded-3" onChange={(e) => setCourse({ ...course, image_file: e.target.files[0] })} />
              </div>

              <div className="col-12">
                <label className="fw-bold text-secondary mb-2 small">تفاصيل ومستهدفات المحتوى العلمي الموجه للطلاب:</label>
                <textarea className="form-control bg-light border-0 p-3 rounded-3" rows="4" placeholder="تفاصيل المنهج..." value={course.description} onChange={(e) => setCourse({ ...course, description: e.target.value })} />
              </div>
            </div>
            <div className="d-flex justify-content-start mt-4 border-top pt-3">
              <button className="btn text-white px-5 py-3 fw-bold rounded-3 shadow" style={{ backgroundColor: '#4f46e5' }} onClick={async () => {
                try {
                  const formData = new FormData();
                  formData.append("title", course.title);
                  formData.append("level", course.level);
                  formData.append("description", course.description);
                  if (course.image_file) {
                    formData.append("image", course.image_file);
                  }

                  await axios.post("http://localhost:5000/api/admin/courses", formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                  });

                  alert("تم بناء وحفظ الدورة الجديدة مع الصورة بنجاح");
                  setCourse({ title: "", description: "", level: "", image_file: null });
                  loadData();
                } catch (err) { alert("فشل تأسيس الدورة ورفع غلافها"); }
              }}>تأكيد حفظ وبناء المنهج</button>
            </div>
          </div>
        )}

        {/* VIEW 4: HIERARCHICAL STRUCTURAL LINKER */}
        {activeTab === "structural-linker" && (
          <div className="card shadow-sm border-0 border-start border-4 border-info rounded-4 p-4 bg-white animate__animated animate__fadeIn">
            <h3 className="fw-bold text-info mb-2 d-flex align-items-center gap-2 border-bottom pb-3">
              <i className="fas fa-bezier-curve"></i> هيكلة المحتوى (تضمين الدورة بالباقة)
            </h3>
            <p className="text-muted small mb-4 mt-1 fs-6">لوحة الربط والتشبيك الفني لتضمين المقررات والمواد داخل باقات وحزم مخصصة للعرض والبيع</p>

            <div className="row g-4">
              <div className="col-md-6">
                <label className="fw-bold text-secondary mb-2 small">اختر الحزمة الحاضنة (الأب):</label>
                <select className="form-select border-0 bg-light p-3 rounded-3 fw-medium" style={{ height: '56px' }} value={mapping.packageId} onChange={(e) => setMapping({ ...mapping, packageId: e.target.value })}>
                  <option value="">-- اضغط لاختيار الحزمة المستهدفة --</option>
                  {packages.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="fw-bold text-secondary mb-2 small">اختر المنهج الملحق المراد دمجه:</label>
                <select className="form-select border-0 bg-light p-3 rounded-3 fw-medium" style={{ height: '56px' }} value={mapping.courseId} onChange={(e) => setMapping({ ...mapping, courseId: e.target.value })}>
                  <option value="">-- اضغط لاختيار المنهج الملحق المراد دمجه وتضمينه --</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
            </div>
            <div className="d-flex justify-content-start mt-4 border-top pt-3">
              <button className="btn btn-info px-5 py-3 fw-bold rounded-3 shadow text-white" onClick={async () => {
                try {
                  await axios.post("http://localhost:5000/api/admin/package-courses", {
                    packageId: parseInt(mapping.packageId),
                    courseId: parseInt(mapping.courseId)
                  });
                  alert("🚀 تم دمج المسار وعرضه بالباقة المستهدفة!");
                  setMapping({ packageId: "", courseId: "" });
                } catch (err) { alert("فشلت محاولة ربط الهيكلة"); }
              }}>تأكيد الرابط وهيكلة المسار</button>
            </div>
          </div>
        )}

        {/* VIEW 5: ADD MODULE */}
        {activeTab === "add-module" && (
          <div className="card shadow-sm border-0 border-start border-4 border-warning rounded-4 p-4 bg-white animate__animated animate__fadeIn">
            <h3 className="fw-bold text-warning mb-2 d-flex align-items-center gap-2 border-bottom pb-3">
              <i className="fas fa-folder-plus"></i> تشييد محور تعليمي رئيسي (Module)
            </h3>
            <p className="text-muted small mb-4 mt-1 fs-6">أضف درسًا أو محورًا مخصصًا لدورة معينة، مع توفير روابط المحتوى المرئي والملفات السحابية</p>

            <div className="row g-4">
              <div className="col-md-9">
                <label className="fw-bold text-secondary mb-2 small">حدد المقرر الأب التابع له هذا الدرس الحاضن:</label>
                <select className="form-select border-0 bg-light p-3 rounded-3 fw-medium" style={{ height: '56px' }} value={moduleData.course_id} onChange={(e) => setModuleData({ ...moduleData, course_id: e.target.value })}>
                  <option value="">-- اضغط لتعيين واختيار المادة التعليمية الحاضنة --</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="fw-bold text-secondary mb-2 small">الترتيب التسلسلي:</label>
                <input type="number" className="form-control bg-light border-0 p-3 text-center rounded-3" style={{ height: '56px' }} placeholder="رقم الترتيب" value={moduleData.sort_order} onChange={(e) => setModuleData({ ...moduleData, sort_order: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="fw-bold text-secondary mb-2 small">اسم المحور التعليمي / الدرس الرئيسي:</label>
                <input className="form-control bg-light border-0 p-3 rounded-3" placeholder="مثال: المدخل إلى القانون الدستوري" value={moduleData.title} onChange={(e) => setModuleData({ ...moduleData, title: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="fw-bold text-secondary mb-2 small">معرّف فيديو اليوتيوب (YouTube Video ID):</label>
                <div className="input-group bg-light rounded-3 overflow-hidden border-0">
                  <span className="input-group-text bg-secondary-subtle border-0 text-muted px-3"><i className="fab fa-youtube text-danger fs-5"></i></span>
                  <input className="form-control bg-light border-0 p-3" placeholder="أدخل معرف الفيديو فقط (مثال: dQw4w9WgXcQ)" value={moduleData.youtube_video_id} onChange={(e) => setModuleData({ ...moduleData, youtube_video_id: e.target.value })} />
                </div>
              </div>

              {/* تعديل حقل الـ PDF تماماً ليصبح حقل تحميل ملف PDF حقيقي */}
              <div className="col-12">
                <label className="fw-bold text-secondary mb-2 small"><i className="fas fa-file-pdf text-danger me-1"></i> تحميل ملف الملخص والـ PDF الخاص بهذا المحور الدراسي:</label>
                <div className="input-group bg-light rounded-3 overflow-hidden border-0">
                  <span className="input-group-text bg-secondary-subtle border-0 text-muted px-3"><i className="fas fa-upload text-danger fs-5"></i></span>
                  <input type="file" accept="application/pdf" className="form-control bg-light border-0 p-3" onChange={(e) => setModuleData({ ...moduleData, pdf_file: e.target.files[0] })} />
                </div>
              </div>

            </div>
            <div className="d-flex justify-content-start mt-4 border-top pt-3">
              <button className="btn btn-warning px-5 py-3 fw-bold text-white rounded-3 shadow" onClick={async () => {
                try {
                  const formData = new FormData();
                  formData.append("course_id", parseInt(moduleData.course_id));
                  formData.append("sort_order", parseInt(moduleData.sort_order));
                  formData.append("title", moduleData.title);
                  formData.append("youtube_video_id", moduleData.youtube_video_id);
                  if (moduleData.pdf_file) {
                    formData.append("pdf", moduleData.pdf_file);
                  }

                  await axios.post("http://localhost:5000/api/admin/modules", formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                  });

                  alert("تم إطلاق وحفظ المحور التعليمي المخصص للدورة مع ملف الـ PDF بنجاح!");
                  setModuleData({ course_id: "", title: "", youtube_video_id: "", pdf_file: null, sort_order: 1 });
                } catch (err) { alert("فشل ترحيل وبناء المحور التعليمي"); }
              }}>تثبيت وإطلاق المحور التعليمي</button>
            </div>
          </div>
        )}

        {/* NEW DYNAMIC INTERACTIVE TAB VIEW 6: ADD NEW LEVEL */}
        {activeTab === "add-level" && (
          <div className="card shadow-sm border-0 border-start border-4 border-dark rounded-4 p-4 bg-white animate__animated animate__fadeIn">
            <h3 className="fw-bold text-dark mb-2 d-flex align-items-center gap-2 border-bottom pb-3">
              <i className="fas fa-sliders-h"></i> إضافة وتثبيت مستوى دراسي جديد
            </h3>
            <p className="text-muted small mb-4 mt-1 fs-6">قم بإضافة الأطوار أو السنوات الدراسية لكي تتمكن من اختيارها وإسناد الكورسات إليها لاحقاً</p>

            <div className="row g-4">
              <div className="col-md-12">
                <label className="fw-bold text-secondary mb-2 small">اسم الطور أو السنة التعليمية:</label>
                <input 
                  className="form-control bg-light border-0 p-3 rounded-3 fw-semibold" 
                  placeholder="مثال: السنة الرابعة متوسط، بكالوريا هندسة طرائق، إلخ..." 
                  value={newLevelName} 
                  onChange={(e) => setNewLevelName(e.target.value)} 
                />
              </div>
            </div>
            
            <div className="d-flex justify-content-start mt-4 border-top pt-3">
              <button className="btn btn-dark px-5 py-3 fw-bold rounded-3 shadow text-white" onClick={handleAddLevelSubmit}>
                <i className="fas fa-save me-2"></i> حفظ المستوى التعليمي الجديد
              </button>
            </div>

            {/* List of current active configurations */}
            <div className="mt-4 bg-light p-3 rounded-3">
              <h6 className="fw-bold text-secondary mb-2"><i className="fas fa-list-ul me-1"></i> المستويات الحالية المدرجة بالسيستم:</h6>
              <div className="d-flex flex-wrap gap-2">
                {dbLevels.map((lvl, index) => (
                  <span key={index} className="badge bg-white text-dark border p-2.5 rounded-3 fw-semibold shadow-xs">
                    {lvl}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminPanel;
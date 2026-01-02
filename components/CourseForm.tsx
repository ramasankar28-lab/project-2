
import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  CheckCircle, 
  Info, 
  AlertCircle, 
  BookOpen, 
  FlaskConical, 
  Laptop, 
  Mic, 
  Building2, 
  Lock,
  ChevronUp,
  ChevronDown,
  Loader2
} from 'lucide-react';
import { CourseFormData, FormErrors, ProgramType } from '../types';

interface CourseFormProps {
  onClose: () => void;
  onSave: (data: CourseFormData) => void;
}

const BRANCH_MAP: Record<ProgramType, string[]> = {
  'B.Tech': ['Computer Science & Engineering', 'Electronics & Communication', 'Mechanical Engineering', 'Civil Engineering', 'Information Technology'],
  'M.Tech': ['VLSI Design', 'Structural Engineering', 'Software Engineering', 'Thermal Engineering'],
  'MBA': ['Finance', 'Marketing', 'Human Resource Management', 'Business Analytics'],
  'MCA': ['Computer Applications', 'Data Science'],
  'B.Sc': ['Mathematics', 'Physics', 'Chemistry', 'Statistics'],
  'M.Sc': ['Advanced Mathematics', 'Applied Physics', 'Organic Chemistry'],
  'Ph.D': ['Interdisciplinary Research', 'Advanced Computational Theory']
};

const REGULATIONS = ['R24', 'R22', 'R20', 'R18', 'R16'];

export const CourseForm: React.FC<CourseFormProps> = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState<CourseFormData>({
    code: '',
    name: '',
    credits: 3.0,
    type: '',
    electiveType: '',
    program: '',
    branch: '',
    regulation: '',
    year: '',
    semester: '',
    isActive: true,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof CourseFormData, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDuplicateChecking, setIsDuplicateChecking] = useState(false);

  // Real-time validation
  const validateField = (name: keyof CourseFormData, value: any) => {
    let error = '';
    switch (name) {
      case 'code':
        if (!value) error = 'Course code is required';
        else if (!/^[A-Z]{2,3}[0-9]{4}$/.test(value)) error = 'Invalid format (e.g., CS2301)';
        break;
      case 'name':
        if (!value) error = 'Course name is required';
        else if (value.length < 5) error = 'Name must be at least 5 characters';
        break;
      case 'credits':
        if (value < 0.5 || value > 10) error = 'Credits must be between 0.5 and 10';
        break;
      case 'type':
      case 'electiveType':
      case 'program':
      case 'branch':
      case 'regulation':
      case 'year':
      case 'semester':
        if (!value) error = 'This field is required';
        break;
    }
    return error;
  };

  const handleBlur = async (name: keyof CourseFormData) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, formData[name]);
    setErrors(prev => ({ ...prev, [name]: error }));

    if (name === 'code' && !error && formData.code) {
      setIsDuplicateChecking(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      setIsDuplicateChecking(false);
      // Logic for duplicate simulation
      if (formData.code === 'CS1001') {
        setErrors(prev => ({ ...prev, code: 'Course code already exists' }));
      }
    }
  };

  const handleChange = (name: keyof CourseFormData, value: any) => {
    let processedValue = value;
    if (name === 'code') processedValue = value.toUpperCase();
    
    setFormData(prev => {
      const newData = { ...prev, [name]: processedValue };
      // Reset dependent fields if program changes
      if (name === 'program') {
        newData.branch = '';
        newData.regulation = '';
      }
      return newData;
    });

    if (touched[name]) {
      setErrors(prev => ({ ...prev, [name]: validateField(name, processedValue) }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: FormErrors = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key as keyof CourseFormData, formData[key as keyof CourseFormData]);
      if (error) newErrors[key as keyof CourseFormData] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setTouched(Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), {}));
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate save
    onSave(formData);
    setIsSubmitting(false);
  };

  const isProgramSelected = !!formData.program;

  return (
    <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full mx-auto overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-300">
      {/* Header */}
      <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Add New Course</h2>
          <p className="text-slate-500 text-sm mt-1">Fill in the course details to add to the institutional curriculum</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left Column: Course Details */}
          <div className="space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-600 flex items-center gap-2">
              <span className="w-6 h-[2px] bg-blue-600"></span>
              Course Essentials
            </h3>
            
            <div className="space-y-4">
              {/* Course Code */}
              <div className="relative">
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Course Code <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => handleChange('code', e.target.value)}
                    onBlur={() => handleBlur('code')}
                    placeholder="e.g., CS2301"
                    maxLength={7}
                    className={`w-full h-11 px-4 rounded-lg border-2 transition-all outline-none ${
                      errors.code ? 'border-rose-300 bg-rose-50/30' : 
                      touched.code && !errors.code ? 'border-emerald-300' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                    }`}
                  />
                  {isDuplicateChecking && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-blue-500" size={18} />}
                  {!isDuplicateChecking && touched.code && !errors.code && <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" size={18} />}
                </div>
                {errors.code && (
                  <div className="flex items-center gap-1.5 mt-1.5 text-rose-500 text-xs font-medium animate-in slide-in-from-top-1">
                    <AlertCircle size={14} /> {errors.code}
                  </div>
                )}
                <p className="text-[11px] text-slate-400 mt-1">Format: 2-3 letter dept code + 4 digits</p>
              </div>

              {/* Course Name */}
              <div className="relative">
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Course Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    onBlur={() => handleBlur('name')}
                    placeholder="e.g., Data Structures and Algorithms"
                    className={`w-full h-11 px-4 rounded-lg border-2 transition-all outline-none ${
                      errors.name ? 'border-rose-300 bg-rose-50/30' : 
                      touched.name && !errors.name ? 'border-emerald-300' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                    }`}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-300">
                    {formData.name.length}/100
                  </div>
                </div>
                {errors.name && <div className="flex items-center gap-1.5 mt-1.5 text-rose-500 text-xs font-medium"><AlertCircle size={14} /> {errors.name}</div>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Credits Stepper */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Course Credits <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center h-11 border-2 border-slate-200 rounded-lg overflow-hidden focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                    <button 
                      type="button"
                      onClick={() => handleChange('credits', Math.max(0.5, formData.credits - 0.5))}
                      className="w-10 h-full flex items-center justify-center hover:bg-slate-50 text-slate-500 active:scale-90 transition-transform"
                    >
                      <ChevronDown size={18} />
                    </button>
                    <div className="flex-1 text-center font-bold text-slate-800 text-lg">
                      {formData.credits.toFixed(1)}
                    </div>
                    <button 
                      type="button"
                      onClick={() => handleChange('credits', Math.min(10, formData.credits + 0.5))}
                      className="w-10 h-full flex items-center justify-center hover:bg-slate-50 text-slate-500 active:scale-90 transition-transform"
                    >
                      <ChevronUp size={18} />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">Range: 0.5 - 10.0</p>
                </div>

                {/* Course Type */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Course Type <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => handleChange('type', e.target.value)}
                    onBlur={() => handleBlur('type')}
                    className={`w-full h-11 px-4 rounded-lg border-2 appearance-none bg-no-repeat bg-[right_1rem_center] bg-[length:1em] transition-all outline-none ${
                      errors.type ? 'border-rose-300' : 'border-slate-200 focus:border-blue-500'
                    }`}
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")` }}
                  >
                    <option value="">Select type</option>
                    <option value="Theory">📚 Theory</option>
                    <option value="Lab">🔬 Lab</option>
                    <option value="Theory + Lab">📚🔬 Theory + Lab</option>
                    <option value="Project">💻 Project</option>
                    <option value="Seminar">🎤 Seminar</option>
                    <option value="Internship">🏢 Internship</option>
                  </select>
                </div>
              </div>

              {/* Elective Type Group */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Elective Classification <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl">
                  {['Core', 'Professional Elective', 'Open Elective'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleChange('electiveType', type)}
                      className={`py-2 px-1 text-[11px] font-bold rounded-lg transition-all ${
                        formData.electiveType === type 
                        ? 'bg-white text-blue-600 shadow-sm ring-1 ring-slate-200' 
                        : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                {errors.electiveType && <div className="text-rose-500 text-[10px] mt-1 font-medium">{errors.electiveType}</div>}
              </div>
            </div>
          </div>

          {/* Right Column: Program & Classification */}
          <div className="space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-2">
              <span className="w-6 h-[2px] bg-emerald-600"></span>
              Academic Context
            </h3>

            <div className="space-y-4">
              {/* Program */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Program <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.program}
                  onChange={(e) => handleChange('program', e.target.value)}
                  onBlur={() => handleBlur('program')}
                  className="w-full h-11 px-4 rounded-lg border-2 border-slate-200 focus:border-blue-500 transition-all outline-none"
                >
                  <option value="">Select program</option>
                  {Object.keys(BRANCH_MAP).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              {/* Branch & Regulation Dependent Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Branch / Specialization <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      disabled={!isProgramSelected}
                      value={formData.branch}
                      onChange={(e) => handleChange('branch', e.target.value)}
                      onBlur={() => handleBlur('branch')}
                      className={`w-full h-11 px-4 rounded-lg border-2 transition-all outline-none disabled:bg-slate-50 disabled:text-slate-400 ${
                        !isProgramSelected ? 'border-slate-100' : 'border-slate-200 focus:border-blue-500'
                      }`}
                    >
                      <option value="">Select branch</option>
                      {isProgramSelected && BRANCH_MAP[formData.program as ProgramType].map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                    {!isProgramSelected && <Lock size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" />}
                  </div>
                </div>

                <div className="relative">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Regulation Year <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      disabled={!isProgramSelected}
                      value={formData.regulation}
                      onChange={(e) => handleChange('regulation', e.target.value)}
                      onBlur={() => handleBlur('regulation')}
                      className={`w-full h-11 px-4 rounded-lg border-2 transition-all outline-none disabled:bg-slate-50 disabled:text-slate-400 ${
                        !isProgramSelected ? 'border-slate-100' : 'border-slate-200 focus:border-blue-500'
                      }`}
                    >
                      <option value="">Select regulation</option>
                      {REGULATIONS.map(r => <option key={r} value={r}>{r} {r === 'R24' && '(Latest)'}</option>)}
                    </select>
                    {!isProgramSelected && <Lock size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" />}
                  </div>
                </div>
              </div>
              {!isProgramSelected && <p className="text-[10px] text-amber-600 font-medium">↑ Select program to unlock branch and regulation</p>}

              {/* Year & Semester */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Academic Year <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.year}
                    onChange={(e) => handleChange('year', e.target.value)}
                    onBlur={() => handleBlur('year')}
                    className="w-full h-11 px-4 rounded-lg border-2 border-slate-200 focus:border-blue-500 transition-all outline-none"
                  >
                    <option value="">Select year</option>
                    <option value="I Year">I Year</option>
                    <option value="II Year">II Year</option>
                    {formData.program !== 'MBA' && formData.program !== 'MCA' && (
                      <>
                        <option value="III Year">III Year</option>
                        <option value="IV Year">IV Year</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Semester <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex bg-slate-100 p-1 rounded-lg h-11">
                    <button
                      type="button"
                      onClick={() => handleChange('semester', 'Odd')}
                      className={`flex-1 rounded-md text-xs font-bold transition-all ${
                        formData.semester === 'Odd' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
                      }`}
                    >
                      Odd
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChange('semester', 'Even')}
                      className={`flex-1 rounded-md text-xs font-bold transition-all ${
                        formData.semester === 'Even' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
                      }`}
                    >
                      Even
                    </button>
                  </div>
                </div>
              </div>

              {/* Course Status Switch */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-800">Course Status</span>
                  <span className="text-[11px] text-slate-500">Enable this course for active student enrollment</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('isActive', !formData.isActive)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                    formData.isActive ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      formData.isActive ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors border-2 border-transparent"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-lg text-sm font-bold shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <CheckCircle size={18} />
                Save Course
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

import { BriefcaseBusiness, User, Mail, Phone, MapPin, Globe } from 'lucide-react'
import React from 'react'

const LinkedInIcon = () => (
  <svg className='size-4' viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
    <rect x="2" y="9" width="4" height="12"/>
    <circle cx="4" cy="4" r="2"/>
  </svg>
)

const PersonalInfoForm = ({ data, onChange, removeBackground, setRemoveBackground, setImageFile }) => {
  const handleChange = (field, value) => {
    onChange({ ...data, [field]: value })
  }

  const fields = [
    { key: "full_name", label: "Full Name", icon: User, type: "text", required: true },
    { key: "email", label: "Email Address", icon: Mail, type: "email", required: true },
    { key: "phone", label: "Phone Number", icon: Phone, type: "tel" },
    { key: "location", label: "Location", icon: MapPin, type: "text" },
    { key: "profession", label: "Profession", icon: BriefcaseBusiness, type: "text" },
    { key: "linkedin", label: "LinkedIn Profile", icon: LinkedInIcon, type: "url" },
    { key: "website", label: "Personal Website", icon: Globe, type: "url" },
  ]

  return (
    <div className='flex flex-col'>

      <h3 className='text-lg font-semibold text-gray-900'>Personal Information</h3>
      <p className='text-sm text-gray-600'>Get Started with the personal information</p>

      {/* Photo Upload Row */}
      <div className='flex items-center gap-3 mt-5'>
        <label className='cursor-pointer flex items-center gap-2 hover:opacity-80 transition-opacity'>
          {data.image ? (
            <img
              src={typeof data.image === 'string' ? data.image : URL.createObjectURL(data.image)}
              alt="user-image"
              className='w-10 h-10 rounded-full object-cover ring-2 ring-slate-300'
            />
          ) : (
            <div className='w-10 h-10 rounded-full border-2 border-slate-400 flex items-center justify-center bg-white'>
              <User className='text-slate-500 size-5' />
            </div>
          )}
          {!data.image && (
            <span className='text-sm text-slate-600'>Upload user image</span>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png"
            className='hidden'
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                handleChange("image", file);
                if (setImageFile) setImageFile(file); // hoist to ResumeBuilder for upload
              }
            }}
          />
        </label>

        {/* Toggle - shown whenever an image exists (new file or saved URL) */}
        {data.image && (
          <div className='flex flex-col gap-2 text-sm'>
            <p className='font-medium text-gray-700'>Remove Background</p>
            <label className='relative inline-flex items-center cursor-pointer w-11 h-6'>
              <input
                type="checkbox"
                className='peer sr-only'
                onChange={() => setRemoveBackground(prev => !prev)}
                checked={removeBackground}
              />
              <div className='w-11 h-6 bg-slate-300 rounded-full peer-checked:bg-green-600 transition-colors duration-200' />
              <span className='absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 peer-checked:translate-x-5' />
            </label>
            {removeBackground && (
              <p className='text-xs text-green-600 font-medium'>✓ Background removed on next save</p>
            )}
          </div>
        )}
      </div>

      {/* Form Fields — stacked vertically */}
      <div className='mt-6 flex flex-col gap-4 w-full'>
        {fields.map((field) => {
          const Icon = field.icon
          return (
            <div key={field.key} className='flex flex-col gap-1 w-full'>
              <label className='flex items-center gap-2 text-sm font-medium text-gray-600'>
                <Icon className="size-4" />
                {field.label}
                {field.required && <span className='text-red-500'>*</span>}
              </label>
              <input
                type={field.type}
                value={data[field.key] || ""}
                onChange={(e) => handleChange(field.key, e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-green-500 focus:border-green-500 outline-none transition-colors text-sm'
                placeholder={`Enter your ${field.label.toLowerCase()}`}
                required={field.required}
              />
            </div>
          )
        })}
      </div>

    </div>
  )
}

export default PersonalInfoForm
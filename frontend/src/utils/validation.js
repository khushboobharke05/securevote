// src/utils/validation.js

export const getFieldError = (name, value, label=name) => {
  if (!value) {
    return `${label} is required`;
  }

  switch (name) {
    case "email":
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return "Please enter a valid email address";
      }
      break;

    case "password":
      if (value.length < 8) {
        return "Password must be at least 8 characters long";
      }
      break;

    case "phone":
      if (!/^[0-9]{10}$/.test(value)) {
        return "Phone number must be exactly 10 digits";
      }
      break;

    case "postalCode":
      if (!/^[0-9]{6}$/.test(value)) {
        return "Postal code must be 6 digits";
      }
      break;

    case "aadharNo":
      if (!/^[0-9]{12}$/.test(value)) {
        return "Aadhar number must be 12 digits";
      }
      break;

    case "panNo":
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value)) {
        return "Invalid PAN format (ABCDE1234F)";
      }
      break;

    case "dob":
      if (!value) {
        return "Date of birth is required";
    }
      const today = new Date();
      const birthDate = new Date(value);
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();

      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      if (age < 18) {
        return "You must be at least 18 years old";
      }
      break;

    case "profileImage":
      if (!value) {
        return "Profile image is required";
      }
      break;

    default:
      if (!value.toString().trim()) {
        return `${label} is required`;
      }
  }

  return ""; // ✅ no error
};

export const validateStep = (fields, formData) => {
  return fields.every(
    (field) => !getFieldError(field.name, formData[field.name])
  );
};
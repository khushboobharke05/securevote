// src/features/auth/config/index.js

export const registerSteps = [
  {
    title: "Basic Info",
    fields: [
      { name: "name", label: "Full Name", componentType: "input", type: "text" },
      { name: "email", label: "Email", componentType: "input", type: "email" },
      { name: "password", label: "Password", componentType: "input", type: "password" },
      { name: "dob", label: "Date of Birth", componentType: "input", type: "date" },
      {
        name: "gender",
        label: "Gender",
        componentType: "select",
        options: [
          { value: "male", label: "Male" },
          { value: "female", label: "Female" },
          { value: "other", label: "Other" },
        ],
      },
      { name: "phone", label: "Phone", componentType: "input", type: "text" },
      {
        name: "profileImage",
        label: "Profile Image",
        componentType: "file",
        type: "file",
      },
    ],
  },
  {
    title: "Address & Identity",
    fields: [
      { name: "houseNo", label: "House No", componentType: "input", type: "number" },
      { name: "street", label: "Street (Colony)", componentType: "input", type: "text" },
      { name: "country", label: "Country", componentType: "select", options: [{ value: "India", label: "India" }] },
      { name: "state", label: "State", componentType: "select", options: [] },
      { name: "city", label: "City / Constituency", componentType: "select", options: [] },
      { name: "postalCode", label: "Postal Code", componentType: "input", type: "text" },
      { name: "aadharNo", label: "Aadhar No", componentType: "input", type: "text" },
      { name: "panNo", label: "PAN No", componentType: "input", type: "text" },
    ],
  },
];

export const loginFields = [
  { name: "email", label: "Email", componentType: "input", type: "email" },
  { name: "password", label: "Password", componentType: "input", type: "password" },
];
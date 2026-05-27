import { useState, useEffect } from "react";
import CommonForm from "../../components/common/form";
import { registerSteps } from "../../config/index";
import { Button } from "../../components/ui/button";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCities, fetchStates, clearCities } from "@/store/location-slice";
import { registerUser } from "@/store/auth-slice";
import { getFieldError, validateStep } from "@/utils/validation";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

function Register() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({ country: "India" });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { states, cities } = useSelector((state) => state.location);
  console.log("STATES:", states);

  const isLastStep = step === registerSteps.length - 1;

  useEffect(() => {
    dispatch(fetchStates());
  }, []);

  useEffect(() => {
    if (formData.state) {
      dispatch(clearCities());
      setFormData((prev) => ({
        ...prev,
        city: "",
      }));
      const selectedState = states.find(
        (s) => s.name === formData.state
      );
      dispatch(fetchCities(selectedState?.id));
    }
  }, [formData.state]);

  const dynamicFields = registerSteps[step].fields.map((field) => {
    if (field.name === "state") {
      return {
        ...field,
        options: states.map((s) => ({
          value: s.name,
          label: s.name,
        })),
      };
    }

    if (field.name === "city") {
      return {
        ...field,
        options: cities.map((c) => ({
          value: c.name,
          label: c.name,
        })),
      };
    }

    return field;
  });

  const isstepValid = validateStep(dynamicFields, formData);

  const handleBack = () => {
    if (step > 0) {
      setStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateStep(dynamicFields, formData)) return;
    if (!isLastStep) {
      setStep((prev) => prev + 1);
      return;
    }

    // ✅ Convert to FormData
    const data = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      if (key === "profileImage") {
        data.append("image", value);
      } else if (key === "country") {
        data.append("country", "India");
      } else if (typeof value === "string") {
        data.append(key, value.trim());
      } else {
        data.append(key, value);
      }
    });

    const res = await dispatch(registerUser(data));
    if (res.meta.requestStatus === "fulfilled") {
      toast.success("Registration successful!");
      navigate("/auth/login");
    } else {
      toast.error(res.payload || "Registration failed");
    }
    console.log("FORM DATA TO SUBMIT:", data);
    console.log("FINAL DATA:", formData);
  };
  return (
  <>
    {/* HEADER */}
    <div className="text-center mb-1">
      <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
        Create Account ✨
      </h1>

      <p className="text-xs sm:text-sm mt-2 text-gray-600">
        Already have an account?{" "}
        <Link to="/auth/login" className="text-cyan-600 font-medium hover:underline">
          Login
        </Link>
      </p>
    </div>

    {/* STEP TITLE */}
    <div className="mb-3">
      <h2 className="text-sm font-semibold text-gray-700">
        {registerSteps[step].title}
      </h2>
      <div className="h-[1px] bg-gray-300 mt-1" />
    </div>

    {/* FORM */}
    <div className="bg-white border rounded-lg p-4 space-y-4">
      <CommonForm
        formControls={dynamicFields}
        buttonText={isLastStep ? "Create Account" : "Next"}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
      />
    </div>

    {/* BACK BUTTON */}
    {step > 0 && (
      <button
        onClick={handleBack}
        className="w-full mt-3 text-xs sm:text-sm text-gray-500 hover:text-gray-800"
      >
        ← Go Back
      </button>
    )}
  </>
);
}

export default Register;
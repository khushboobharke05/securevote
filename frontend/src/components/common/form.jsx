import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { Button } from "../../components/ui/button";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import { useState } from "react";
import { getFieldError } from "@/utils/validation";

function CommonForm({
  formControls,
  formData,
  setFormData,
  onSubmit,
  buttonText = "Submit",
  isBtnDisabled = false,
}) {
  const [showPassword, setShowPassword] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  function renderInputs(control, error) {
    const value = formData[control.name] || "";

    const base =
      "bg-white border border-gray-300 text-gray-800 placeholder:text-gray-400 rounded-md px-3 py-2 transition-all duration-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 hover:border-cyan-400";
    const borderStyle = touched[control.name]
      ? error
        ? "border-red-500 focus:ring-red-500"
        : "border-green-500 focus:ring-green-500"
      : "";

    switch (control.componentType) {
      case "input":
        if (control.type === "password") {
          const isVisible = showPassword[control.name];

          return (
            <div className="relative">
              <Input
                type={isVisible ? "text" : "password"}
                value={value}
                onChange={(e) =>
                  handleChange(control.name, e.target.value)
                }
                className={`${base} ${borderStyle}`}
              />
              <button
                type="button"
                className="absolute right-3 top-2 text-gray-500"
                onClick={() =>
                  setShowPassword((prev) => ({
                    ...prev,
                    [control.name]: !prev[control.name],
                  }))
                }
              >
                {isVisible ? <IoMdEyeOff /> : <IoMdEye />}
              </button>
            </div>
          );
        }

        return (
          <Input
            type={control.type || "text"}
            value={value}
            placeholder={control.label}
            onChange={(e) =>
              handleChange(control.name, e.target.value)
            }
            className={`${base} ${borderStyle}`}
          />
        );

      case "select":
        return (
          <Select
            value={value ? String(value) : ""}
            onValueChange={(val) => handleChange(control.name, val)}
          >
            <SelectTrigger className={base}>
              <SelectValue placeholder={`Select ${control.label}`} />
            </SelectTrigger>
            <SelectContent>
              {control.options?.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "file":
        return (
          <div className="space-y-2">
            {!value ? (
              <label className="flex items-center justify-center w-full p-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-cyan-500 transition text-sm text-gray-500">
                Click to upload image
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) =>
                    handleChange(control.name, e.target.files[0])
                  }
                />
              </label>
            ) : (
              <div className="flex items-center justify-between p-2 border rounded-md bg-gray-50">
                <div className="flex items-center gap-2">
                  <img
                    src={URL.createObjectURL(value)}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <span className="text-xs text-gray-600 truncate max-w-[120px]">
                    {value.name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleChange(control.name, null)}
                  className="text-red-500 text-xs hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        );

      case "textarea":
        return (
          <Textarea
            value={value}
            placeholder={control.label}
            onChange={(e) =>
              handleChange(control.name, e.target.value)
            }
            className={`${base} ${borderStyle}`}
          />
        );

      default:
        return null;
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 sm:space-y-5">
      {formControls.map((control) => {
        const value = formData[control.name];
        const error = getFieldError(control.name, value, control.label);

        return (
          <div key={control.name} className="space-y-1">
            <Label className="text-sm text-gray-700">
              {control.label}
            </Label>

            {renderInputs(control, error)}

            {touched[control.name] && error && (
              <p className="text-red-500 text-xs">{error}</p>
            )}
          </div>
        );
      })}

      <Button
        disabled={isBtnDisabled}
        type="submit"
        className="w-full h-10 sm:h-11 bg-cyan-600 hover:bg-cyan-700 text-white"
      >
        {buttonText}
      </Button>
    </form>
  );
}

export default CommonForm;
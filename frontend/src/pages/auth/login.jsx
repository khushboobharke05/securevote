import { useState } from "react";
import CommonForm from "../../components/common/form";
import { loginFields } from "../../config/index";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux"; 
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { forgotPassword } from "@/store/password-slice";
import { loginUser } from "@/store/auth-slice";
import { toast } from "sonner";

function Login() {
  const [formData, setFormData] = useState({});
  const [showForgotDialog, setShowForgotDialog] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [isForgotLoading, setIsForgotLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error("Email and password required");
      return;
    }

    const res = await dispatch(loginUser(formData));

    if (res.meta.requestStatus === "fulfilled") {
      toast.success("Login successful");
      const userRole = res.payload.user?.role?.toUpperCase(); 

      if (userRole === "ADMIN") {
        navigate("/admin/elections");
      } else {
        navigate("/voter/home");
      }
    } else {
      toast.error(res.payload || "Login failed");
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setIsForgotLoading(true);
    const res = await dispatch(forgotPassword(forgotEmail));
    setIsForgotLoading(false);
    if (forgotPassword.fulfilled.match(res)) {
      toast.success("Reset link sent to your email!");
      setShowForgotDialog(false);
    } else {
      toast.error(res.payload || "Failed to send link");
    }
  };

  return (
    <>
      {/* HEADER */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Welcome back 👋
        </h1>
        <p className="text-sm text-gray-500">
          Login to continue voting securely
        </p>
      </div>

      <CommonForm
        formControls={loginFields}
        buttonText="Login"
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
      />

      {/* FORGOT PASSWORD (correct position) */}
      <div className="text-right mt-2">
        <button 
          onClick={() => setShowForgotDialog(true)}
          className="text-sm text-cyan-600 hover:underline">
          Forgot Password?
        </button>
      </div>

      {/* CREATE ACCOUNT BELOW */}
      <p className="text-center text-sm mt-4 text-gray-600">
        Don’t have an account?{" "}
        <Link to="/auth/register" className="text-cyan-600 font-medium hover:underline">
          Create account
        </Link>
      </p>
      <Dialog open={showForgotDialog} onOpenChange={setShowForgotDialog}>
        <DialogContent className="rounded-[2.5rem] border-none p-10">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">
              Identity <span className="text-cyan-600">Recovery_</span>
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleForgotSubmit} className="space-y-6 mt-4 italic">
            <p className="text-[10px] text-slate-500 font-black uppercase leading-relaxed tracking-widest">
              Enter your registered email to receive a secure reset link.
            </p>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input 
                type="email" 
                placeholder="EMAIL ADDRESS" 
                className="pl-12 h-14 rounded-2xl border-slate-100 bg-slate-50 font-bold"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                required
              />
            </div>
            <Button 
              disabled={isForgotLoading}
              className="w-full h-14 bg-cyan-600 hover:bg-cyan-700 text-white font-black uppercase rounded-2xl shadow-lg italic"
            >
              {isForgotLoading ? <Loader2 className="animate-spin" /> : "Send Reset Link"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default Login;
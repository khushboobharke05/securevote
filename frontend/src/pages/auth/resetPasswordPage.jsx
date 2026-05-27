import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { verifyResetToken, resetPassword } from "@/store/password-slice";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import { ShieldCheck, AlertCircle, Loader2 } from "lucide-react";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useSelector((state) => state.auth);

  const [openTokenExpired, setOpenTokenExpired] = useState(false);
  const [openResetDialog, setOpenResetDialog] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState(""); // Frontend-only validation
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const verifyStatus = sessionStorage.getItem("resetTokenVerified");

    if (verifyStatus === null) {
      dispatch(verifyResetToken(token))
        .unwrap()
        .then(() => {
          sessionStorage.setItem("resetTokenVerified", "true");
          setOpenResetDialog(true);
        })
        .catch((err) => {
          sessionStorage.setItem("resetTokenVerified", "false");
          setOpenTokenExpired(true);
          toast.error(err || "Something went wrong");
        });
    } else if (verifyStatus === "true") {
      setOpenResetDialog(true);
    } else {
      setOpenTokenExpired(true);
    }
  }, [dispatch, token]);

  const handleResetPassword = () => {
    // Check if passwords match locally
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    // Only send the 'password' field as your API expects
    dispatch(resetPassword({ token, password }))
      .unwrap()
      .then(() => {
        toast.success("Security credentials updated successfully.");
        sessionStorage.removeItem("resetTokenVerified");
        setOpenResetDialog(false);
        navigate("/auth/login");
      })
      .catch((err) => {
        toast.error(err || "Failed to update password");
      });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center italic">
      {/* 1. Loading State */}
      {!openTokenExpired && !openResetDialog && (
         <div className="flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-cyan-600" size={48} />
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em]">Validating Session Protocol...</p>
         </div>
      )}

      {/* 2. Token Expired Dialog */}
      <Dialog open={openTokenExpired} onOpenChange={() => {}}>
        <DialogContent className="rounded-[2.5rem] p-10 text-center border-none shadow-2xl">
          <DialogHeader className="items-center">
            <div className="bg-red-50 p-4 rounded-3xl mb-4 text-red-500">
               <AlertCircle size={40} />
            </div>
            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">
              Link <span className="text-red-500">Invalidated_</span>
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-500 font-medium mt-2">
            This reset token has expired or has already been used. Please request a new link from the login terminal.
          </p>
          <Button onClick={() => {
              sessionStorage.removeItem("resetTokenVerified");
              navigate("/auth/login");
          }} className="w-full h-14 bg-slate-900 mt-6 rounded-2xl font-black uppercase italic">
            Back to Terminal
          </Button>
        </DialogContent>
      </Dialog>

      {/* 3. Reset Password Dialog */}
      <Dialog open={openResetDialog} onOpenChange={() => {}}>
        <DialogContent className="rounded-[2.5rem] p-10 border-none shadow-2xl">
          <DialogHeader className="items-center text-center">
            <div className="bg-cyan-50 p-4 rounded-3xl mb-4 text-cyan-600">
               <ShieldCheck size={40} />
            </div>
            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">
              Credential <span className="text-cyan-600">Update_</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            {/* New Password Input */}
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="NEW PASSWORD"
                className="h-14 rounded-2xl bg-slate-50 border-none font-bold pr-12 text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-600 transition-colors"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <IoMdEyeOff size={22} /> : <IoMdEye size={22} />}
              </button>
            </div>

            {/* Confirm Password Input (UI Only) */}
            <div className="relative">
              <Input
                type={showConfirmPassword ? "text": "password"}
                placeholder="RE-ENTER PASSWORD"
                className="h-14 rounded-2xl bg-slate-50 border-none font-bold pr-12 text-sm"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-600 transition-colors"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                {showConfirmPassword ? <IoMdEyeOff size={22} /> : <IoMdEye size={22} />}
              </button>
            </div>

            <Button 
              onClick={handleResetPassword} 
              disabled={isLoading || !password || !confirmPassword}
              className="w-full h-14 bg-cyan-600 hover:bg-cyan-700 text-white font-black uppercase rounded-2xl shadow-lg mt-4 transition-all active:scale-95"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : "Authorize Reset"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
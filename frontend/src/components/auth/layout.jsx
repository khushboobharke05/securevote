import { Outlet } from "react-router-dom";
import authImage from "../../assets/authImage.jpg";

function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">

      {/* MOBILE IMAGE (TOP) */}
      <div className="lg:hidden bg-gradient-to-br from-slate-100 via-blue-50 to-cyan-100 px-6 pt-8 pb-4 text-center relative overflow-hidden">

        <div className="absolute top-0 left-0 w-40 h-40 bg-cyan-200/30 blur-2xl rounded-full" />

        <img
          src={authImage}
          alt="Vote"
          className="w-40 mx-auto mb-3 object-contain"
        />

        <h2 className="text-base font-semibold text-gray-800">
          Secure Digital Voting
        </h2>

        <p className="text-xs text-gray-500 mt-1">
          Safe. Transparent. Easy.
        </p>
      </div>

      {/* LEFT SIDE (DESKTOP ONLY) */}
      <div className="hidden lg:flex w-1/2 items-center justify-center relative overflow-hidden
        bg-gradient-to-br from-slate-100 via-blue-50 to-cyan-100">

        <div className="absolute top-10 left-10 w-72 h-72 bg-cyan-300/30 blur-3xl rounded-full" />
        <div className="absolute bottom-10 right-10 w-72 h-72 bg-blue-300/20 blur-3xl rounded-full" />

        <div className="relative z-10 max-w-md text-center px-6">
          <img
            src={authImage}
            alt="Vote"
            className="w-full object-contain mb-6 drop-shadow-sm"
          />

          <h2 className="text-lg font-semibold text-gray-800">
            Secure Digital Voting
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Participate with trust and transparency.
          </p>
        </div>
      </div>

      {/* RIGHT FORM */}
      <div className="flex flex-1 items-center justify-center px-4 sm:px-6 lg:px-12 bg-white">

        <div className="w-full max-w-md">
          <div className="bg-white p-6 sm:p-8 rounded-xl border shadow-md
            hover:shadow-lg transition-all duration-300">

            <Outlet />

          </div>
        </div>

      </div>
    </div>
  );
}

export default AuthLayout;
"use client";
import Image from 'next/image';
import React, { useState } from 'react';

const RegisterPage: React.FC = () => {
	const [form, setForm] = useState({
		name: '',
		email: '',
		password: '',
		confirmPassword: '',
		terms: false,
	});
	const [showPassword, setShowPassword] = useState(false);

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement>
	) => {
		const { name, value, type, checked } = e.target;
		setForm((prev) => ({
			...prev,
			[name]: type === 'checkbox' ? checked : value,
		}));
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		// TODO: Add registration logic
	};

		return (
			<div className="min-h-screen flex flex-col bg-white md:flex-row font-sans">
				{/* Left Image Section */}
				<div className="hidden md:block md:w-[60%] w-full h-[400px] md:h-auto relative">
					<Image
						src="/images/registerPageImage.webp"
						alt="Registration Side"
						fill
						className="object-cover"
						priority
					/>
				</div>
				{/* Right Form Section */}
				<div className="flex w-full md:w-[40%] items-center justify-center p-4">
					<div className="bg-white shadow-lg w-full max-w-sm p-6 border border-gray-200">
						<h2 className="text-[1.5rem] font-semibold mb-5 text-[#222] tracking-tight">
							<span className="border-b-4 border-[#29b9fc] pb-1">Registration</span>
						</h2>
						<form onSubmit={handleSubmit} className="space-y-4">
							<div className="relative">
								<span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
									<svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 12c2.7 0 8 1.34 8 4v2H4v-2c0-2.66 5.3-4 8-4zm0-2a4 4 0 100-8 4 4 0 000 8z"/></svg>
								</span>
								<input
									type="text"
									name="name"
									value={form.name}
									onChange={handleChange}
									placeholder="Enter your name"
									className="w-full pl-9 pr-3 py-2 border-b border-gray-300 focus:outline-none focus:border-[#407BFF] text-gray-700 placeholder-gray-400 text-[1rem]"
									required
								/>
							</div>
							<div className="relative">
								<span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
									<svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16v16H4V4zm8 8a4 4 0 100-8 4 4 0 000 8z"/></svg>
								</span>
								<input
									type="email"
									name="email"
									value={form.email}
									onChange={handleChange}
									placeholder="Enter your email"
									className="w-full pl-9 pr-3 py-2 border-b border-gray-300 focus:outline-none focus:border-[#407BFF] text-gray-700 placeholder-gray-400 text-[1rem]"
									required
								/>
							</div>
							<div className="relative">
								<span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
									<svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 17a5 5 0 100-10 5 5 0 000 10zm0 2c-3.33 0-10 1.67-10 5v2h20v-2c0-3.33-6.67-5-10-5z"/></svg>
								</span>
								<input
									type={showPassword ? 'text' : 'password'}
									name="password"
									value={form.password}
									onChange={handleChange}
									placeholder="Create a password"
									className="w-full pl-9 pr-3 py-2 border-b border-gray-300 focus:outline-none focus:border-[#407BFF] text-gray-700 placeholder-gray-400 text-[1rem]"
									required
								/>
							</div>
							<div className="relative">
								<span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
									<svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 17a5 5 0 100-10 5 5 0 000 10zm0 2c-3.33 0-10 1.67-10 5v2h20v-2c0-3.33-6.67-5-10-5z"/></svg>
								</span>
								<input
									type={showPassword ? 'text' : 'password'}
									name="confirmPassword"
									value={form.confirmPassword}
									onChange={handleChange}
									placeholder="Confirm a password"
									className="w-full pl-9 pr-3 py-2 border-b border-gray-300 focus:outline-none focus:border-[#407BFF] text-gray-700 placeholder-gray-400 text-[1rem]"
									required
								/>
								<button
									type="button"
									className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
									onClick={() => setShowPassword((prev) => !prev)}
									tabIndex={-1}
									aria-label="Toggle password visibility"
								>
									<svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>
								</button>
							</div>
							<div className="flex items-center">
								<input
									type="checkbox"
									name="terms"
									checked={form.terms}
									onChange={handleChange}
									className="accent-[#407BFF] w-4 h-4 mr-2"
									required
								/>
								<label htmlFor="terms" className="text-gray-600 text-[0.95rem]">
									I accept all <a> terms &amp; conditions </a>
								</label>
							</div>
							<button
								type="submit"
								className="w-full bg-[#29b9fc] text-white font-medium py-2 mt-1 border-none hover:bg-[#17b1f8] transition-colors text-[1.05rem]"
							>
								Register Now
							</button>
						</form>
						<div className="mt-5 text-center text-gray-600 text-[0.95rem]">
							Already have an account?{' '}
							<a href="/auth/login" className="text-[#407BFF] font-medium hover:underline">Login now</a>
						</div>
					</div>
				</div>
			</div>
		);
};

export default RegisterPage;

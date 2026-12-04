'use client'; 

import {useState, FormEvent } from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import { signUpUser } from '@/services/authService';


// This is the registration page where users
//  can sign up with their email, password, full name, and college
// The form will call the signUpUser function from the authService

export default function RegisterPage(){
    const router = useRouter();
    const [email,setEmail] = useState('');
    const [password,setPassword] = useState('');
    const [fullName,setFullName] = useState('');
    const [college,setCollege] = useState('');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);


    // Handle form submission

    const handleSubmit = async (e:FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg(null);

        const {data, error} = await signUpUser({
            email,
            password,
            fullName,
            college
        });

        if (error){
            setErrorMsg(error.message);
            setLoading(false);
            
        }
        else if (data){
            //redirect to main feed after registration
            router.push('/');
        }
        
    };


    return (
        <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-navy-100 bg-white p-6 sm:p-8">
            <p className="text-sm font-medium text-navy-800">Join the community</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-navy-950">Create an account</h1>
            <p className="mt-2 text-sm text-navy-800/65">Sign up to share and manage study resources.</p>

            {errorMsg && (
                <div role="alert" className="mt-5 rounded-md border border-navy-800/20 bg-navy-50 p-3 text-sm text-navy-950">
                    {errorMsg}
                    </div>
            )}


            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                    <label htmlFor="register-name" className="block text-sm font-medium text-navy-950">Full Name</label>
                    <input
                        id="register-name"
                        type ="text"
                        required
                        autoComplete="name"
                        className="mt-1.5 w-full rounded-md border border-navy-100 px-3 py-2.5 text-sm text-navy-950 focus:border-navy-800 focus:outline-none"
                        value={fullName}
                        onChange={(e)=> setFullName(e.target.value)}
                        />
                </div>
                <div>
                    <label htmlFor="register-email" className="block text-sm font-medium text-navy-950">Email</label>
                    <input
                        id="register-email"
                        type="email"
                        required
                        autoComplete="email"
                        className="mt-1.5 w-full rounded-md border border-navy-100 px-3 py-2.5 text-sm text-navy-950 focus:border-navy-800 focus:outline-none"
                        value= {email}
                        onChange={(e) => setEmail(e.target.value)}
                        />
                </div>
                <div>
                    <label htmlFor="register-college" className="block text-sm font-medium text-navy-950">College/Department</label>
                    <input
                        id="register-college"
                        type="text"
                        placeholder="e.g., Bachelor of Information Technology"
                        autoComplete="organization-title"
                        className="mt-1.5 w-full rounded-md border border-navy-100 px-3 py-2.5 text-sm text-navy-950 placeholder:text-navy-800/45 focus:border-navy-800 focus:outline-none"
                        value = {college}
                        onChange={(e) => setCollege(e.target.value)}
                    />

                </div>

                <div>
                    <label htmlFor="register-password" className="block text-sm font-medium text-navy-950">Password</label>
                    <input
                        id="register-password"
                        type="password"
                        required
                        autoComplete="new-password"
                        className="mt-1.5 w-full rounded-md border border-navy-100 px-3 py-2.5 text-sm text-navy-950 focus:border-navy-800 focus:outline-none"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}

                    />
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-md bg-navy-950 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? 'Creating Account...': 'Create account'}

                </button>
            </form>
            <p className="mt-5 text-center text-sm text-navy-800/70">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-navy-950 underline underline-offset-4">
                    Log in
                </Link>
            </p>
        </div>
        </main>
    );
}
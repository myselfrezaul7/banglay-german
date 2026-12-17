import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
            <h2 className="text-4xl md:text-6xl font-bold mb-4">404</h2>
            <p className="text-xl md:text-2xl mb-8">Page Not Found</p>
            <p className="mb-8 text-slate-600 dark:text-slate-400">Could not find requested resource</p>
            <Link href="/" className="glass-control-primary min-h-[48px] px-6 text-base font-bold">
                Return Home
            </Link>
        </div>
    );
}

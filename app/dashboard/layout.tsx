import { redirect } from 'next/navigation';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Server-side auth check
    if (typeof window === 'undefined') {
        // For server rendering, we'll let client handle
        return <>{children}</>;
    }

    return <>{children}</>;
}


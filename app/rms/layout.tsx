import QueryProvider from '@/components/providers/QueryProvider';
import RMSLayoutWrapper from '@/components/rms/RMSLayoutWrapper';

export default function RMSLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <QueryProvider>
            <RMSLayoutWrapper>
                {children}
            </RMSLayoutWrapper>
        </QueryProvider>
    );
}

import "./globals.css";
import { ReduxProviders } from "@/redux/provider";
import TanstackProviders from "@/shared/components/DataGrid/provider";
import { Toaster } from "react-hot-toast";
import AuthInitializer from "@/auth/AuthInitializer";
import AuthGuard from "@/auth/AuthGuard";
import AppWrapper from "@/auth/AppWrapper";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ReduxProviders>
          <TanstackProviders>
            <AuthInitializer />

            <AuthGuard>
              <AppWrapper>{children}</AppWrapper>
            </AuthGuard>

            <Toaster position="top-center" />
          </TanstackProviders>
        </ReduxProviders>
      </body>
    </html>
  );
}

import { withAuth } from "next-auth/middleware";
import type { NextRequestWithAuth } from "next-auth/middleware";
import type { NextFetchEvent } from "next/server";

const authProxy = withAuth({
    pages: {
        signIn: "/signin",
    },
});

export function proxy(
    request: NextRequestWithAuth,
    event: NextFetchEvent
) {
    return authProxy(request, event);
}

export const config = {
    matcher: ["/dashboard/:path*", "/profile/:path*"],
};
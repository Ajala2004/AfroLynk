// // middleware.ts
// import { authMiddleware } from "@clerk/nextjs/server";

// export default authMiddleware({
//   // default behavior is fine. If you want to protect specific routes, configure here.
// });

// export const config = {
//   matcher: ["/checkout/:path*", "/api/(.*)"], // protect checkout if desired
// };
 import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)'
])

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}

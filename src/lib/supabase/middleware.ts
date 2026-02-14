import { environment } from "@/configs/environment";
import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request
    })

    const { SUPABASE_URL, SUPABASE_ANON_KEY } = environment

    const supabase = createServerClient(
        SUPABASE_URL!, SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                    supabaseResponse = NextResponse.next({ request })
                    cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));

                }
            }
        }
    )

    const {
        data: { user }
    } = await supabase.auth.getUser()

    if (!user && !request.nextUrl.pathname.startsWith('/login') && !request.nextUrl.pathname.startsWith('/register')) {
        const url = request.nextUrl.clone();
        url.pathname = '/login';
        const redirectResponse = NextResponse.redirect(url);
        // Copy cookies from supabaseResponse to preserve session
        const allCookies = supabaseResponse.cookies.getAll();
        allCookies.forEach((cookie) => {
            redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
        })
        return redirectResponse;
    }

    if (user && request.nextUrl.pathname === '/login') {
        const url = request.nextUrl.clone();
        url.pathname = '/';
        const redirectResponse = NextResponse.redirect(url);
        const allCookies = supabaseResponse.cookies.getAll();
        allCookies.forEach((cookie) => {
            redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
        })
        return redirectResponse;
    }


    return supabaseResponse
}
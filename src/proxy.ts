import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Next.js 16 renombró middleware a proxy. Hace una comprobación optimista de
 * sesión y rol; la autorización definitiva se repite en layouts y acciones.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const isIntranet = pathname === "/intranet" || pathname.startsWith("/intranet/");
  if (!isAdmin && !isIntranet) return NextResponse.next();

  const adminLogin = pathname === "/admin/login";
  const intranetLogin = pathname === "/intranet/login";

  if (!isSupabaseConfigured()) {
    if (adminLogin || intranetLogin) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = isAdmin ? "/admin/login" : "/intranet/login";
    url.search = "?config=missing";
    return NextResponse.redirect(url);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    if (adminLogin || intranetLogin) return response;
    const url = request.nextUrl.clone();
    url.pathname = isAdmin ? "/admin/login" : "/intranet/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, active")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !profile.active) {
    if (adminLogin || intranetLogin) return response;
    const url = request.nextUrl.clone();
    url.pathname = isAdmin ? "/admin/login" : "/intranet/login";
    url.search = "?error=inactive";
    return NextResponse.redirect(url);
  }

  const isAdminRole = profile.role === "admin" || profile.role === "superadmin";

  if (adminLogin) {
    if (isAdminRole) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return response;
  }

  if (intranetLogin) {
    if (profile.role === "demo_parent") {
      const url = request.nextUrl.clone();
      url.pathname = "/intranet/panel";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return response;
  }

  if (isAdmin && !isAdminRole) {
    const url = request.nextUrl.clone();
    url.pathname = profile.role === "demo_parent" ? "/intranet/panel" : "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (isIntranet && profile.role !== "demo_parent") {
    const url = request.nextUrl.clone();
    url.pathname = isAdminRole ? "/admin" : "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/intranet/:path*"],
};

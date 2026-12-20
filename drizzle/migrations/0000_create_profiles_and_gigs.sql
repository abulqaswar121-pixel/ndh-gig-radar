CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  is_pro boolean NOT NULL DEFAULT false,
  pro_expires_at timestamptz,
  alert_preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, alert_preferences) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT TO authenticated
  USING (id = (select auth.uid()));
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));

CREATE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.gigs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 5 AND 140),
  description text NOT NULL CHECK (char_length(description) BETWEEN 20 AND 4000),
  budget_display text NOT NULL CHECK (char_length(budget_display) BETWEEN 1 AND 40),
  budget_min integer NOT NULL DEFAULT 0 CHECK (budget_min >= 0),
  source text NOT NULL CHECK (source IN ('Freelancer.com','Contra','Reddit','RemoteOK','Direct Client')),
  tech_stack text[] NOT NULL DEFAULT '{}' CHECK (cardinality(tech_stack) <= 8),
  apply_url text NOT NULL CHECK (char_length(apply_url) <= 500 AND apply_url ~* '^(https?://|mailto:)'),
  posted_at timestamptz NOT NULL DEFAULT now(),
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true
);
CREATE INDEX gigs_active_posted_idx ON public.gigs (is_active, posted_at DESC);
GRANT SELECT, INSERT ON public.gigs TO anon, authenticated;
GRANT ALL ON public.gigs TO service_role;
ALTER TABLE public.gigs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors read gigs older than 12 hours" ON public.gigs FOR SELECT TO anon
  USING (is_active AND posted_at <= now() - interval '12 hours');
CREATE POLICY "Members read unlocked gigs" ON public.gigs FOR SELECT TO authenticated
  USING (
    is_active AND (
      posted_at <= now() - interval '12 hours'
      OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = (select auth.uid())
          AND p.is_pro
          AND (p.pro_expires_at IS NULL OR p.pro_expires_at > now())
      )
    )
  );
CREATE POLICY "Anyone can submit a gig for review" ON public.gigs FOR INSERT TO anon, authenticated
  WITH CHECK (is_active = false AND is_featured = false AND source = 'Direct Client');

-- Board feed: every active gig, with description and apply link hidden while locked.
CREATE FUNCTION public.list_gigs()
RETURNS TABLE (
  id uuid, title text, description text, budget_display text, budget_min integer,
  source text, tech_stack text[], apply_url text, posted_at timestamptz,
  is_featured boolean, is_locked boolean
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH viewer AS (
    SELECT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.is_pro
        AND (p.pro_expires_at IS NULL OR p.pro_expires_at > now())
    ) AS pro
  )
  SELECT g.id, g.title,
    CASE WHEN v.pro OR g.posted_at <= now() - interval '12 hours' THEN g.description END,
    g.budget_display, g.budget_min, g.source, g.tech_stack,
    CASE WHEN v.pro OR g.posted_at <= now() - interval '12 hours' THEN g.apply_url END,
    g.posted_at, g.is_featured,
    NOT (v.pro OR g.posted_at <= now() - interval '12 hours')
  FROM public.gigs g CROSS JOIN viewer v
  WHERE g.is_active
  ORDER BY g.is_featured DESC, g.posted_at DESC, g.id
  LIMIT 500;
$$;
REVOKE EXECUTE ON FUNCTION public.list_gigs() FROM public;
GRANT EXECUTE ON FUNCTION public.list_gigs() TO anon, authenticated, service_role;

INSERT INTO public.gigs (title, description, budget_display, budget_min, source, tech_stack, apply_url, posted_at, is_featured) VALUES
('Rebuild SaaS marketing site in Webflow with CMS blog',
 'Series A fintech needs its 9-page marketing site rebuilt in Webflow from finished Figma files. Includes CMS blog, pricing page with toggle, and basic interactions. Two-week timeline, clear feedback rounds.',
 '$2,400 Fixed', 2400, 'Direct Client', ARRAY['Webflow','UI/UX & Figma'], 'https://ndhnet.com', now() - interval '14 hours', true),
('Lovable expert to ship an internal client portal MVP',
 'We have a working prototype built in Lovable and need someone to add login, a client dashboard, and file uploads. Must be comfortable with Lovable Cloud and able to hand over clean, documented work.',
 '$850 Fixed', 850, 'Contra', ARRAY['Lovable / AI Builder','React / Next.js'], 'https://contra.com/opportunities', now() - interval '6 minutes', false),
('WordPress speed fix and Elementor cleanup for law firm',
 'Our site scores 34 on mobile PageSpeed. Need image optimisation, plugin audit, caching setup and removal of unused Elementor widgets. Target is 85+ on mobile without changing the design.',
 '$320 Fixed', 320, 'Freelancer.com', ARRAY['WordPress'], 'https://www.freelancer.com/jobs/wordpress', now() - interval '11 minutes', false),
('Next.js developer for dashboard UI (ongoing)',
 'Analytics startup looking for a React / Next.js developer to build dashboard screens from Figma. Tailwind and TypeScript required. Starts at 20 hours a week with room to grow.',
 '$45/hr', 45, 'RemoteOK', ARRAY['React / Next.js','UI/UX & Figma'], 'https://remoteok.com/remote-react-jobs', now() - interval '19 minutes', false),
('[Hiring] Shopify theme tweaks for skincare brand',
 'Need product page redesign on Dawn theme: sticky add-to-cart, ingredient accordion, bundle upsell block and a cleaner mobile menu. Please share two Shopify stores you have worked on.',
 '$450 Fixed', 450, 'Reddit', ARRAY['Shopify'], 'https://www.reddit.com/r/forhire/', now() - interval '27 minutes', false),
('Landing page design in Figma for AI note-taking app',
 'One long-form landing page plus a mobile version. We have brand colours and a logo, nothing else. Looking for a bold, modern look with strong product screenshots and a clear waitlist section.',
 '$600 Fixed', 600, 'Contra', ARRAY['UI/UX & Figma'], 'https://contra.com/opportunities', now() - interval '34 minutes', false),
('Build booking web app with an AI builder (Lovable or similar)',
 'Small physiotherapy clinic needs an online booking tool: service list, calendar slots, email confirmations and a simple admin view. Happy for it to be built with Lovable to keep cost and time down.',
 '$1,200 Fixed', 1200, 'Freelancer.com', ARRAY['Lovable / AI Builder'], 'https://www.freelancer.com/jobs/website-design', now() - interval '45 minutes', false),
('Migrate 40-page site from WordPress to Webflow',
 'Architecture studio moving off WordPress. Need all pages, project portfolio and blog posts migrated to Webflow CMS with redirects kept in place. Design stays the same, small cleanup welcome.',
 '$1,800 Fixed', 1800, 'Freelancer.com', ARRAY['Webflow','WordPress'], 'https://www.freelancer.com/jobs/webflow', now() - interval '15 hours', false),
('[Hiring] React developer to fix bugs in Next.js storefront',
 'Checkout page breaks on Safari and product filters reset on back navigation. Need someone who can jump into an existing Next.js 14 codebase and fix a list of 8 issues this week.',
 '$35/hr', 35, 'Reddit', ARRAY['React / Next.js'], 'https://www.reddit.com/r/forhire/', now() - interval '16 hours', false),
('Restaurant website with online menu and reservations',
 'Family restaurant needs a simple 5-page WordPress site with a menu page we can edit ourselves, a reservation form and Google Maps. We will supply photos and text.',
 '$280 Fixed', 280, 'Direct Client', ARRAY['WordPress'], 'https://ndhnet.com', now() - interval '17 hours', false),
('Shopify store setup for print-on-demand clothing line',
 'New brand launching with 24 products. Need theme setup, collection pages, Printful connection, shipping rules and a size guide popup. Brand kit and product mockups are ready.',
 '$700 Fixed', 700, 'RemoteOK', ARRAY['Shopify','UI/UX & Figma'], 'https://remoteok.com/remote-shopify-jobs', now() - interval '18 hours', false),
('Turn Figma designs into a Lovable app for coaching business',
 'Six screens designed in Figma: sign-up, programme list, lesson view, progress tracker, profile and payments. Need them built as a working web app in Lovable with member login.',
 '$950 Fixed', 950, 'Contra', ARRAY['Lovable / AI Builder','UI/UX & Figma'], 'https://contra.com/opportunities', now() - interval '20 hours', false);
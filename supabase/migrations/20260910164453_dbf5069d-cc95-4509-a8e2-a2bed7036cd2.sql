
CREATE TYPE public.app_role AS ENUM ('admin', 'student');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  class_level text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Assigns a role on first sign-in: first ever member becomes admin, rest students.
CREATE OR REPLACE FUNCTION public.claim_initial_role()
RETURNS public.app_role
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  existing public.app_role;
  assigned public.app_role;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT role INTO existing FROM public.user_roles WHERE user_id = uid LIMIT 1;
  IF existing IS NOT NULL THEN
    RETURN existing;
  END IF;

  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    assigned := 'student';
  ELSE
    assigned := 'admin';
  END IF;

  INSERT INTO public.user_roles (user_id, role) VALUES (uid, assigned)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN assigned;
END;
$$;
GRANT EXECUTE ON FUNCTION public.claim_initial_role() TO authenticated;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'General',
  is_published boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcements TO authenticated;
GRANT ALL ON public.announcements TO service_role;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read published announcements" ON public.announcements FOR SELECT TO authenticated
  USING (is_published OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage announcements" ON public.announcements FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER announcements_updated_at BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL DEFAULT '',
  title text NOT NULL,
  lecturer text NOT NULL DEFAULT '',
  room text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.courses TO authenticated;
GRANT ALL ON public.courses TO service_role;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read courses" ON public.courses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage courses" ON public.courses FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER courses_updated_at BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.timetable_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week smallint NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  subject text NOT NULL,
  lecturer text NOT NULL DEFAULT '',
  room text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.timetable_entries TO authenticated;
GRANT ALL ON public.timetable_entries TO service_role;
ALTER TABLE public.timetable_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read timetable" ON public.timetable_entries FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage timetable" ON public.timetable_entries FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER timetable_updated_at BEFORE UPDATE ON public.timetable_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.school_info (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL DEFAULT 'General',
  label text NOT NULL,
  value text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.school_info TO authenticated;
GRANT ALL ON public.school_info TO service_role;
ALTER TABLE public.school_info ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read school info" ON public.school_info FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage school info" ON public.school_info FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER school_info_updated_at BEFORE UPDATE ON public.school_info
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.personal_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  notes text NOT NULL DEFAULT '',
  due_date date NOT NULL DEFAULT current_date,
  due_time time,
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.personal_tasks TO authenticated;
GRANT ALL ON public.personal_tasks TO service_role;
ALTER TABLE public.personal_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students manage own tasks" ON public.personal_tasks FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

INSERT INTO public.announcements (title, body, category) VALUES
('Midterm timetable published', 'The midterm examination timetable is now available in the Timetable section. Please confirm your room assignments before Friday.', 'Exams'),
('Library opens late during revision week', 'The main library will stay open until 10:00 pm from Monday to Thursday throughout revision week.', 'Library'),
('Career day holds on the 22nd', 'Employers and alumni will be in the main hall from 10:00 am to 4:00 pm. Bring a printed copy of your CV.', 'Events');

INSERT INTO public.courses (code, title, lecturer, room, description) VALUES
('MTH 201', 'Further Mathematics', 'Mr. A. Bassey', 'Room 214', 'Calculus, sequences and series with weekly problem sets.'),
('CSC 240', 'Introduction to Computing', 'Mrs. N. Ade', 'Lab B', 'Programming fundamentals and practical lab sessions.'),
('ENG 110', 'Use of English', 'Ms. C. Eze', 'Hall B', 'Comprehension, composition and oral presentation.'),
('PHY 205', 'Physics Practical', 'Dr. S. Haddad', 'Block 3', 'Weekly laboratory experiments and reporting.');

INSERT INTO public.timetable_entries (day_of_week, start_time, end_time, subject, lecturer, room) VALUES
(1, '08:30', '10:00', 'Further Mathematics', 'Mr. A. Bassey', 'Room 214'),
(1, '10:30', '12:00', 'Use of English', 'Ms. C. Eze', 'Hall B'),
(2, '08:30', '10:00', 'Introduction to Computing', 'Mrs. N. Ade', 'Lab B'),
(2, '13:00', '15:00', 'Physics Practical', 'Dr. S. Haddad', 'Block 3'),
(3, '08:30', '10:00', 'Further Mathematics', 'Mr. A. Bassey', 'Room 214'),
(3, '10:30', '12:00', 'Introduction to Computing', 'Mrs. N. Ade', 'Lab B'),
(4, '09:00', '11:00', 'Physics Practical', 'Dr. S. Haddad', 'Block 3'),
(5, '08:30', '10:00', 'Use of English', 'Ms. C. Eze', 'Hall B');

INSERT INTO public.school_info (category, label, value, sort_order) VALUES
('Contact', 'School office', '+234 800 000 0000', 1),
('Contact', 'Email', 'office@abconnectschool.edu', 2),
('Contact', 'Address', 'ABConnect School, Main Campus', 3),
('Term dates', 'Term begins', 'Monday, 14 September', 1),
('Term dates', 'Midterm break', '26 - 30 October', 2),
('Term dates', 'Term ends', 'Friday, 11 December', 3),
('Resources', 'Library hours', 'Mon - Fri, 8:00 am - 6:00 pm', 1),
('Resources', 'Counselling', 'Walk-in, Wednesdays 2:00 pm - 4:00 pm', 2);

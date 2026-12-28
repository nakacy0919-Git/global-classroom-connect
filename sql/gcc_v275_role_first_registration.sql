-- V27.5: distinguish self-registering students from teacher/class registrations.
-- Existing guest registrations retain the previous teacher/class behaviour.
ALTER TABLE gcc_ops_v248.guests_v257 ADD COLUMN registration_role text NOT NULL DEFAULT 'teacher'
 CHECK(registration_role IN ('teacher','student'));
ALTER TABLE gcc_ops_v248.guests_v257 ADD CONSTRAINT gcc275_single_student_registration CHECK (
 registration_role<>'student' OR (participation_mode='students_only' AND requested_students=1
 AND jsonb_array_length(students)=1 AND jsonb_array_length(helpers)=0
 AND coalesce(char_length(btrim(students->0->>'grade')),0)>0 AND contact_email=''));
-- Preserve the existing private edit token, session locking, capacity, host approval and roles.
DO $migration$
DECLARE v record; def text;
BEGIN
 FOR v IN SELECT * FROM (VALUES
 ('public.gcc_v257_guest_registration(text,text,text,jsonb)', $old$secret text;mode text;$old$, $new$secret text;mode text;reg_role text;$new$),
 ('public.gcc_v257_guest_registration(text,text,text,jsonb)', $old$mode:=p_data->>'participation_mode';$old$, $new$mode:=p_data->>'participation_mode';
  reg_role:=CASE WHEN p_action='create' THEN coalesce(p_data->>'registration_role','teacher') ELSE g.registration_role END;
  IF reg_role NOT IN ('teacher','student') OR (p_action='update' AND p_data ? 'registration_role' AND p_data->>'registration_role' IS DISTINCT FROM g.registration_role) THEN RAISE EXCEPTION 'Invalid registration role';END IF;$new$),
 ('public.gcc_v257_guest_registration(text,text,text,jsonb)', $old$expected:=greatest((p_data->>'expected')::int,jsonb_array_length(roster));$old$, $new$expected:=greatest((p_data->>'expected')::int,jsonb_array_length(roster));
  IF reg_role='student' AND (mode<>'students_only' OR expected<>1 OR jsonb_array_length(roster)<>1 OR jsonb_array_length(new_helpers)<>0 OR coalesce(char_length(btrim(roster->0->>'grade')),0)=0 OR (p_action='create' AND email<>'')) THEN
   RAISE EXCEPTION 'Student registration requires one student, grade and no adult facilitator or email';
  END IF;$new$),
 ('public.gcc_v257_guest_registration(text,text,text,jsonb)', $old$students,helpers,last_students_added,last_students_added_at)
   VALUES(a.id,secret,teacher,school,country,email,mode,expected,roster,new_helpers,added,$old$, $new$students,helpers,last_students_added,last_students_added_at,registration_role)
   VALUES(a.id,secret,teacher,school,country,email,mode,expected,roster,new_helpers,added,$new$),
 ('public.gcc_v257_guest_registration(text,text,text,jsonb)', $old$CASE WHEN added>0 THEN now() END) RETURNING * INTO g;$old$, $new$CASE WHEN added>0 THEN now() END,reg_role) RETURNING * INTO g;$new$),
 ('public.gcc_v257_guest_registration(text,text,text,jsonb)', $old$'participation_mode',g.participation_mode,'expected',g.requested_students$old$, $new$'registration_role',g.registration_role,'participation_mode',g.participation_mode,'expected',g.requested_students$new$),
 ('public.gcc_v249_session_operations(uuid,text,jsonb)', $old$'guest',g.id IS NOT NULL,'student_list_updated_at'$old$, $new$'guest',g.id IS NOT NULL,'registration_role',g.registration_role,'student_list_updated_at'$new$),
 ('public.gcc_v249_session_operations(uuid,text,jsonb)', $old$'participation_mode',g.participation_mode,'guest',true)$old$, $new$'participation_mode',g.participation_mode,'guest',true,'registration_role',g.registration_role,'student_name',CASE WHEN g.registration_role='student' THEN g.students->0->>'name' END,'student_grade',CASE WHEN g.registration_role='student' THEN g.students->0->>'grade' END)$new$)
 ) AS changes(f,old_text,new_text) LOOP
  def:=pg_get_functiondef(v.f::regprocedure);
  IF position(v.old_text IN def)=0 THEN RAISE EXCEPTION 'Unexpected installed definition: %',v.f; END IF;
  EXECUTE replace(def,v.old_text,v.new_text);
 END LOOP;
END $migration$;

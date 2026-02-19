-- Seed Data for Skill Atlas (Frontend React Domain)

DO $$
DECLARE
  -- Occupation ID
  frontend_id uuid;

  -- Skill IDs
  html_id uuid;
  css_id uuid;
  js_id uuid;
  react_id uuid;
  ts_id uuid;
  git_id uuid;
  npm_id uuid;

BEGIN

  -- 1. Create Occupation
  INSERT INTO occupations (slug, name, description)
  VALUES ('frontend-developer', 'Frontend Developer', 'Builds user interfaces for the web using HTML, CSS, and JavaScript.')
  RETURNING id INTO frontend_id;

  -- 2. Create Skills (The Atoms)
  -- HTML
  INSERT INTO skills (slug, name, category, description)
  VALUES ('html-basics', 'HTML Basics', 'Language', 'Understand the structure of web pages.')
  RETURNING id INTO html_id;

  -- CSS
  INSERT INTO skills (slug, name, category, description)
  VALUES ('css-basics', 'CSS Basics', 'Language', 'Style web pages with Cascading Style Sheets.')
  RETURNING id INTO css_id;

  -- JavaScript
  INSERT INTO skills (slug, name, category, description)
  VALUES ('javascript-core', 'JavaScript Core', 'Language', 'Programming logic for the web.')
  RETURNING id INTO js_id;

  -- React
  INSERT INTO skills (slug, name, category, description)
  VALUES ('react-core', 'React Core', 'Framework', 'A JavaScript library for building user interfaces.')
  RETURNING id INTO react_id;

  -- TypeScript
  INSERT INTO skills (slug, name, category, description)
  VALUES ('typescript-basics', 'TypeScript Basics', 'Language', 'Typed superset of JavaScript.')
  RETURNING id INTO ts_id;
  
  -- Git
  INSERT INTO skills (slug, name, category, description)
  VALUES ('git-basics', 'Git Version Control', 'Tool', 'Track changes in code.')
  RETURNING id INTO git_id;

  -- NPM
  INSERT INTO skills (slug, name, category, description)
  VALUES ('npm-basics', 'NPM Package Manager', 'Tool', 'Manage project dependencies.')
  RETURNING id INTO npm_id;


  -- 3. Create Dependencies (The Edges)
  -- HTML -> CSS
  INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
  VALUES (html_id, css_id, 'hard');

  -- HTML -> JS
  INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
  VALUES (html_id, js_id, 'hard');

  -- CSS -> JS (Visuals before Logic often makes sense but not strict)
  -- Let's make it 'soft' or 'recommended'
  INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
  VALUES (css_id, js_id, 'soft');

  -- JS -> React
  INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
  VALUES (js_id, react_id, 'hard');

  -- JS -> TypeScript
  INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
  VALUES (js_id, ts_id, 'hard');

  -- JS -> NPM
  INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
  VALUES (js_id, npm_id, 'hard');

  -- Git is independent but often learned early. Let's make it a prereq for React (since you usually clone repos)
  INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
  VALUES (git_id, react_id, 'soft');


  -- 4. Link Occupation to Target Skills
  -- The main goal of "Frontend Developer" in this simplified view is "React Core" and "TypeScript Basics"
  INSERT INTO occupation_skills (occupation_id, skill_id, is_primary)
  VALUES (frontend_id, react_id, true);

  INSERT INTO occupation_skills (occupation_id, skill_id, is_primary)
  VALUES (frontend_id, ts_id, true);

END $$;

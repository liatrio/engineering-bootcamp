-- One PostgreSQL server, one database per service, and one login per service.
-- Each service owns its database and can connect only to that one, so "no
-- service reads another service's tables" is enforced, not just agreed.
-- The postgres superuser stays for people administering the server.
-- This runs once, the first time the postgres volume is created.
CREATE ROLE employees_service LOGIN PASSWORD 'employees_service';
CREATE ROLE projects_service LOGIN PASSWORD 'projects_service';
CREATE ROLE assignments_service LOGIN PASSWORD 'assignments_service';

-- The owner of a database can create tables in it, which migrations need.
CREATE DATABASE employees OWNER employees_service;
CREATE DATABASE projects OWNER projects_service;
CREATE DATABASE assignments OWNER assignments_service;

-- By default every role may connect to every database. Only owners may now.
REVOKE CONNECT ON DATABASE employees FROM PUBLIC;
REVOKE CONNECT ON DATABASE projects FROM PUBLIC;
REVOKE CONNECT ON DATABASE assignments FROM PUBLIC;

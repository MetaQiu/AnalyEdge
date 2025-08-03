drop table if exists websites;
create table websites (
  id integer primary key autoincrement,
  name text not null,
  domain text not null,
  created_at datetime default current_timestamp,
  updated_at datetime default current_timestamp
);

drop table if exists page_visits;
create table page_visits (
  id integer primary key autoincrement,
  website_id integer not null,
  url_path text not null,
  referrer_domain text not null,
  referrer_path text not null,
  visitor_ip text not null,
  created_at datetime default current_timestamp,
  updated_at datetime default current_timestamp
);

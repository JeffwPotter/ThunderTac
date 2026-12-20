-- One database per replay library. The match is the atomic replacement unit.
CREATE TABLE IF NOT EXISTS matches (
 session_id TEXT PRIMARY KEY, map TEXT NOT NULL, mission TEXT NOT NULL,
 started_utc TEXT, duration_s REAL, replay_version INTEGER, decoder_version TEXT,
 winner INTEGER, winner_confidence TEXT, winner_signal TEXT, team1_size INTEGER,
 team2_size INTEGER, team1_awards INTEGER, team2_awards INTEGER,
 observed_low_br REAL, observed_high_br REAL, rated_players INTEGER,
 fingerprint TEXT NOT NULL, enriched INTEGER NOT NULL, converted_utc TEXT, indexed_utc TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS players (
 session_id TEXT REFERENCES matches ON DELETE CASCADE, slot INTEGER,
 user_id TEXT, name TEXT, team INTEGER, outcome TEXT, lineup_br REAL, effective_br REAL,
 steps_below_max INTEGER, premade INTEGER, kills INTEGER, deaths INTEGER, assists INTEGER,
 captures INTEGER, score INTEGER, PRIMARY KEY(session_id,slot)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS spawns (
 session_id TEXT, unit INTEGER, slot INTEGER NOT NULL, spawn_no INTEGER, model TEXT,
 vehicle TEXT, class TEXT, br REAL, br_source TEXT, start_ms INTEGER, end_ms INTEGER,
 duration_ms INTEGER, destroyed INTEGER, PRIMARY KEY(session_id,unit),
 UNIQUE(session_id,slot,spawn_no), FOREIGN KEY(session_id,slot) REFERENCES players ON DELETE CASCADE
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS positions (
 session_id TEXT, unit INTEGER, t_ms INTEGER, x REAL NOT NULL, y REAL NOT NULL, z REAL NOT NULL,
 PRIMARY KEY(session_id,unit,t_ms), FOREIGN KEY(session_id,unit) REFERENCES spawns ON DELETE CASCADE
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS engagements (
 session_id TEXT REFERENCES matches ON DELETE CASCADE, event_no INTEGER, t_ms INTEGER,
 killer_unit INTEGER, killer_slot INTEGER, killer_kind TEXT,
 victim_unit INTEGER, victim_slot INTEGER, victim_kind TEXT, weapon TEXT, team_kill INTEGER,
 killer_x REAL,killer_y REAL,killer_z REAL,victim_x REAL,victim_y REAL,victim_z REAL,
 distance_m REAL, PRIMARY KEY(session_id,event_no)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS objectives (
 session_id TEXT REFERENCES matches ON DELETE CASCADE, name TEXT, shape TEXT, x REAL, y REAL, z REAL,
 size_x REAL, size_z REAL, source TEXT NOT NULL, PRIMARY KEY(session_id,name)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS matches_map ON matches(map,mission,started_utc);
CREATE INDEX IF NOT EXISTS players_user ON players(user_id);
CREATE INDEX IF NOT EXISTS engagements_killer ON engagements(session_id,killer_unit);
CREATE INDEX IF NOT EXISTS engagements_victim ON engagements(session_id,victim_unit);
CREATE TABLE IF NOT EXISTS firing_positions (
 session_id TEXT, event_no INTEGER, attribution TEXT NOT NULL, fire_ms INTEGER,
 shooter_x REAL, shooter_y REAL, shooter_z REAL, target_x REAL, target_y REAL, target_z REAL,
 bearing_deg REAL, elevation_deg REAL, heading_deg REAL, pitch_deg REAL, roll_deg REAL,
 range_m REAL, sample_gap_ms REAL, estimated_hit_ms INTEGER,
 estimated_victim_x REAL, estimated_victim_y REAL, estimated_victim_z REAL,
 PRIMARY KEY(session_id,event_no),
 FOREIGN KEY(session_id,event_no) REFERENCES engagements ON DELETE CASCADE
) WITHOUT ROWID;

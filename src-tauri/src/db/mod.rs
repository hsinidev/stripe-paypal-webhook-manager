pub mod schema;
pub mod seed;
pub mod queries;

use rusqlite::Connection;
use std::path::PathBuf;
use std::sync::Mutex;

pub struct DatabaseState {
    pub conn: Mutex<Connection>,
}

pub fn initialize_database(app_data_dir: Option<PathBuf>) -> DatabaseState {
    let conn = if let Some(dir) = app_data_dir {
        std::fs::create_dir_all(&dir).ok();
        let db_path = dir.join("fintech_webhooks.db");
        Connection::open(&db_path).unwrap_or_else(|_| Connection::open_in_memory().unwrap())
    } else {
        Connection::open_in_memory().unwrap()
    };

    conn.execute_batch(schema::CREATE_SCHEMA_SQL).ok();
    seed::seed_initial_fintech(&conn).ok();

    DatabaseState {
        conn: Mutex::new(conn),
    }
}

package main

// Use the Windows 10/11 SQLite runtime so offline viewer builds need neither
// a C compiler nor a separately deployed database service.
import (
	"fmt"
	"unsafe"

	"golang.org/x/sys/windows"
)

var sqlite = windows.NewLazySystemDLL("winsqlite3.dll")
var (
	dbOpen    = sqlite.NewProc("sqlite3_open")
	dbClose   = sqlite.NewProc("sqlite3_close")
	dbTimeout = sqlite.NewProc("sqlite3_busy_timeout")
	dbError   = sqlite.NewProc("sqlite3_extended_errcode")
	prepare   = sqlite.NewProc("sqlite3_prepare_v2")
	bindText  = sqlite.NewProc("sqlite3_bind_text")
	bindNull  = sqlite.NewProc("sqlite3_bind_null")
	step      = sqlite.NewProc("sqlite3_step")
	column    = sqlite.NewProc("sqlite3_column_int")
	reset     = sqlite.NewProc("sqlite3_reset")
	finalize  = sqlite.NewProc("sqlite3_finalize")
)

type nativeDB struct {
	handle uintptr
	stmts  map[string]uintptr
}

func openGroundDB(path string) (groundDB, error) {
	for _, p := range []*windows.LazyProc{dbOpen, dbClose, dbTimeout, dbError, prepare, bindText, bindNull, step, column, reset, finalize} {
		if err := p.Find(); err != nil {
			return nil, err
		}
	}
	db := &nativeDB{stmts: make(map[string]uintptr)}
	name, err := windows.BytePtrFromString(path)
	if err != nil {
		return nil, err
	}
	rc, _, _ := dbOpen.Call(uintptr(unsafe.Pointer(name)), uintptr(unsafe.Pointer(&db.handle)))
	if rc != 0 {
		err = db.err()
		db.close()
		return nil, err
	}
	dbTimeout.Call(db.handle, 5000)
	return db, nil
}

func (db *nativeDB) err() error {
	code, _, _ := dbError.Call(db.handle)
	reason := map[uintptr]string{5: "database busy", 8: "read-only database", 10: "disk I/O error", 11: "corrupt database", 13: "disk full", 14: "cannot open database", 19: "constraint failed", 26: "invalid database"}[code&255]
	if reason == "" {
		reason = "database operation failed"
	}
	return fmt.Errorf("SQLite %d: %s", code, reason)
}

func (db *nativeDB) close() {
	for _, stmt := range db.stmts {
		finalize.Call(stmt)
	}
	dbClose.Call(db.handle)
}

// run returns the first column of a single integer row for the indexer.
// SQLite column affinity converts bound numeric text to INTEGER or REAL.
func (db *nativeDB) run(sql string, args ...any) (int, error) {
	var result int
	err := db.rows(sql, 1, func(row []int) { result = row[0] }, args...)
	return result, err
}

// Numeric map queries use scaled integers to avoid platform-specific floating point calls.
// The row buffer is reused on each iteration.
func (db *nativeDB) rows(sql string, width int, visit func([]int), args ...any) error {
	stmt := db.stmts[sql]
	if stmt == 0 {
		query, err := windows.BytePtrFromString(sql)
		if err != nil {
			return err
		}
		rc, _, _ := prepare.Call(db.handle, uintptr(unsafe.Pointer(query)), ^uintptr(0), uintptr(unsafe.Pointer(&stmt)), 0)
		if rc != 0 {
			return db.err()
		}
		db.stmts[sql] = stmt
	}
	defer reset.Call(stmt)
	for i, v := range args {
		var rc uintptr
		if v == nil {
			rc, _, _ = bindNull.Call(stmt, uintptr(i+1))
		} else {
			s := fmt.Sprint(v)
			p, err := windows.BytePtrFromString(s)
			if err != nil {
				return err
			}
			// SQLITE_TRANSIENT copies the bytes before returning to Go.
			rc, _, _ = bindText.Call(stmt, uintptr(i+1), uintptr(unsafe.Pointer(p)), uintptr(len(s)), ^uintptr(0))
		}
		if rc != 0 {
			return db.err()
		}
	}
	row := make([]int, width)
	for {
		rc, _, _ := step.Call(stmt)
		if rc == 101 {
			return nil
		}
		if rc != 100 {
			return db.err()
		}
		for i := range row {
			v, _, _ := column.Call(stmt, uintptr(i))
			row[i] = int(int32(v))
		}
		visit(row)
	}
}

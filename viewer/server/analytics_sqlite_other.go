//go:build !windows

package main

import "errors"

func openGroundDB(string) (groundDB, error) {
	return nil, errors.New("ground indexing requires Windows 10/11 SQLite")
}

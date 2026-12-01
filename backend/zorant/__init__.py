"""Zorant backend project.

PyMySQL is pure Python, so it installs on shared hosting without a compiler.
It stands in for the mysqlclient driver Django expects.
"""

try:
    import pymysql

    pymysql.install_as_MySQLdb()
except ImportError:  # SQLite-only development without PyMySQL installed
    pass

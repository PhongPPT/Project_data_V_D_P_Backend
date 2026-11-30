import { types } from 'pg'

// Keep the numeric coordinate fields compatible with the former Go API.
types.setTypeParser(1700, Number)

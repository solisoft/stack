#!/bin/sh
exec soli serve . --port "$1" --workers "$2" --strict-port --dev

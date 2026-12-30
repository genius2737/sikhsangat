#!/bin/bash
# Prints every file of the out folder into the run's log, packed, so that a session that cannot open GitHub's file store can read it.
cd /home/user/kit/out 2>/dev/null || exit 0; [ -n "$(ls -A)" ] || exit 0
echo "@@PACK BEGIN"; tar cJf - . | base64 -w 4000 | sed 's/^/@@/'; echo "@@PACK END"

cd "$(dirname "$0")/../audio/clips" || exit 1
B=https://elevenlabsusercontent.com/database/workspace/40feef0cc780428a99262452973ef079/content_generation
Q="Expires=1796090400&KeyName=assets-cdn-key-1&Signature="
curl -sfo V_mem_rina.mp3 "$B/MZmqxOrDOH6XFOdzEPyu/aOFdH5ATI1cZcWzT4PGC/content.mp3?${Q}6jXIyt6oUX8LiRS3WZGAAu5W63U="
curl -sfo V_mem_baye.mp3 "$B/bXpS0nH95BmuXMzfaZtJ/PsoJzCLs7vifZpZfv43j/content.mp3?${Q}P7nEHhkFkeSZ5JOxgck_Cy5HSyA="
curl -sfo V_mem_fredo.mp3 "$B/hO3rbogJgtvyHSDdkZFj/Gb8tiC9lndoaOshScvYZ/content.mp3?${Q}_qODmOsZ6ZRrbqDD_r2iu3_UHVM="
curl -sfo V_mem_tari.mp3 "$B/OHmriSadZ37LHx8DPS1P/zMbOWPLZMwQStZbJj8Jf/content.mp3?${Q}-TKm_Y7y6kwmHuU5Vq_JNRt1SqE="
curl -sfo V_mem_tachi.mp3 "$B/lZofaDmEyZ7JVI80TcjW/H1amnArFtT5bBmRhffWO/content.mp3?${Q}0FwtXTlhCJAnUWuBsfB4flLQRmc="
ls -la V_mem_*
file V_mem_rina.mp3

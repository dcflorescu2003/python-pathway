-- Pure SQL regression cases: no real accounts or notifications are changed.
WITH cases(days, expected) AS (VALUES (8, NULL::int), (7,7), (3,7), (2,2), (1,2), (0,0), (-1,0)),
actual AS (
 SELECT days, expected, CASE WHEN days>7 THEN NULL WHEN days<=0 THEN 0 WHEN days<=2 THEN 2 ELSE 7 END AS stage FROM cases
)
SELECT bool_and(stage IS NOT DISTINCT FROM expected) AS passed FROM actual;

#ifndef ASGN4_H
#define ASGN4_H

#include <stdbool.h>

/* Convert a signed integer to a string in any base from 2 through 36.
   The returned string is allocated here, so the caller must free it. */
char *decimalToBase(long long value, unsigned int base);

/* Read a number written in a base from 2 through 36.
   Returns false when the text is invalid or the result will not fit. */
bool baseToDecimal(const char *text, unsigned int base, long long *value);

#endif

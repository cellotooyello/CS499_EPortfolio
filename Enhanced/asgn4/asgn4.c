#include "asgn4.h"

#include <ctype.h>
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>

static const char DIGITS[] = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/* Turn one character into its numeric digit value. */
static int digitValue(char character) {
  if (character >= '0' && character <= '9') {
    return character - '0';
  }
  if (character >= 'A' && character <= 'Z') {
    return character - 'A' + 10;
  }
  if (character >= 'a' && character <= 'z') {
    return character - 'a' + 10;
  }
  return -1;
}

/* Format a number by collecting its remainders, then reversing the digits. */
char *decimalToBase(long long value, unsigned int base) {
  if (base < 2 || base > 36) {
    return NULL;
  }

  bool negative = value < 0;
  /* Unsigned subtraction also handles LLONG_MIN without negating it. */
  unsigned long long magnitude = negative
      ? 0ULL - (unsigned long long)value
      : (unsigned long long)value;
  char reversed[sizeof(unsigned long long) * CHAR_BIT];
  size_t digitCount = 0;

  do {
    reversed[digitCount++] = DIGITS[magnitude % base];
    magnitude /= base;
  } while (magnitude != 0);

  size_t resultLength = digitCount + (negative ? 1 : 0);
  char *result = malloc(resultLength + 1);
  if (result == NULL) {
    return NULL;
  }

  size_t position = 0;
  if (negative) {
    result[position++] = '-';
  }
  while (digitCount > 0) {
    result[position++] = reversed[--digitCount];
  }
  result[position] = '\0';
  return result;
}

/* Parse digits from left to right and stop before signed overflow can happen. */
bool baseToDecimal(const char *text, unsigned int base, long long *value) {
  if (text == NULL || value == NULL || base < 2 || base > 36) {
    return false;
  }

  while (isspace((unsigned char)*text)) {
    text++;
  }

  bool negative = false;
  if (*text == '-' || *text == '+') {
    negative = *text == '-';
    text++;
  }

  /* Accept the usual binary, octal, and hexadecimal prefixes. */
  if (text[0] == '0' &&
      ((base == 2 && (text[1] == 'b' || text[1] == 'B')) ||
       (base == 8 && (text[1] == 'o' || text[1] == 'O')) ||
       (base == 16 && (text[1] == 'x' || text[1] == 'X')))) {
    text += 2;
  }

  unsigned long long limit = (unsigned long long)LLONG_MAX;
  if (negative) {
    limit++;
  }

  unsigned long long magnitude = 0;
  size_t digitCount = 0;
  while (*text != '\0' && !isspace((unsigned char)*text)) {
    int digit = digitValue(*text);
    if (digit < 0 || (unsigned int)digit >= base) {
      return false;
    }

    /* Check the next multiply and add against the signed result limit. */
    if (magnitude > (limit - (unsigned int)digit) / base) {
      return false;
    }
    magnitude = magnitude * base + (unsigned int)digit;
    digitCount++;
    text++;
  }

  if (digitCount == 0) {
    return false;
  }
  while (isspace((unsigned char)*text)) {
    text++;
  }
  if (*text != '\0') {
    return false;
  }

  if (negative) {
    *value = magnitude == (unsigned long long)LLONG_MAX + 1ULL
        ? LLONG_MIN
        : -(long long)magnitude;
  } else {
    *value = (long long)magnitude;
  }
  return true;
}

/* Show the original binary and hexadecimal examples with the shared routines. */
#ifndef ASGN4_NO_MAIN
int main(void) {
  long long decimalValue = 0;
  char *binary = decimalToBase(255, 2);
  char *hexadecimal = decimalToBase(255, 16);

  if (binary == NULL || hexadecimal == NULL) {
    fprintf(stderr, "Could not allocate a conversion result.\n");
    free(binary);
    free(hexadecimal);
    return EXIT_FAILURE;
  }

  printf("255 in binary: %s\n", binary);
  printf("255 in hexadecimal: %s\n", hexadecimal);

  if (baseToDecimal("0b11111111", 2, &decimalValue)) {
    printf("Binary back to decimal: %lld\n", decimalValue);
  } else {
    fprintf(stderr, "The binary value could not be converted.\n");
    free(binary);
    free(hexadecimal);
    return EXIT_FAILURE;
  }

  if (baseToDecimal("0xFF", 16, &decimalValue)) {
    printf("Hexadecimal back to decimal: %lld\n", decimalValue);
  } else {
    fprintf(stderr, "The hexadecimal value could not be converted.\n");
    free(binary);
    free(hexadecimal);
    return EXIT_FAILURE;
  }

  free(binary);
  free(hexadecimal);
  return EXIT_SUCCESS;
}
#endif

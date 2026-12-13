#include "asgn4.h"

#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int checks = 0;
static int failures = 0;

/* Keep a running count so the program reports every failed check. */
static void check(int passed, const char *description) {
  checks++;
  if (!passed) {
    failures++;
    printf("FAIL: %s\n", description);
  }
}

/* Make sure a formatted value matches the expected string. */
static void checkText(long long value, unsigned int base,
                     const char *expected, const char *description) {
  char *result = decimalToBase(value, base);
  check(result != NULL && strcmp(result, expected) == 0, description);
  free(result);
}

/* Make sure a value can be formatted and parsed back without changing. */
static void checkRoundTrip(long long value, unsigned int base) {
  char description[96];
  char *formatted = decimalToBase(value, base);
  long long parsed = 0;
  int passed = formatted != NULL &&
      baseToDecimal(formatted, base, &parsed) && parsed == value;

  snprintf(description, sizeof(description),
           "round trip for base %u and value %lld", base, value);
  check(passed, description);
  free(formatted);
}

int main(void) {
  long long value = 0;
  char minimumValue[64];

  checkText(0, 2, "0", "zero formats as one zero digit");
  checkText(255, 2, "11111111", "255 formats in binary");
  checkText(255, 16, "FF", "255 formats in uppercase hexadecimal");
  checkText(-42, 16, "-2A", "negative values keep their sign");
  checkText(35, 36, "Z", "base 36 uses letters for higher digits");
  snprintf(minimumValue, sizeof(minimumValue), "%lld", LLONG_MIN);
  checkText(LLONG_MIN, 10, minimumValue, "minimum signed value formats safely");
  check(decimalToBase(10, 1) == NULL, "base below 2 is rejected");
  check(decimalToBase(10, 37) == NULL, "base above 36 is rejected");

  check(baseToDecimal("0b11111111", 2, &value) && value == 255,
        "binary prefix is accepted");
  check(baseToDecimal("0o17", 8, &value) && value == 15,
        "octal prefix is accepted");
  check(baseToDecimal("0xFF", 16, &value) && value == 255,
        "hexadecimal prefix is accepted");
  check(baseToDecimal("-2a", 16, &value) && value == -42,
        "lowercase hexadecimal digits are accepted");
  check(baseToDecimal(" +123 \t", 10, &value) && value == 123,
        "sign and surrounding whitespace are accepted");

  check(!baseToDecimal("", 10, &value), "empty input is rejected");
  check(!baseToDecimal("   ", 10, &value), "whitespace input is rejected");
  check(!baseToDecimal("+", 10, &value), "sign without digits is rejected");
  check(!baseToDecimal("0x", 16, &value), "prefix without digits is rejected");
  check(!baseToDecimal("102", 2, &value), "digit outside the base is rejected");
  check(!baseToDecimal("12Z", 10, &value), "trailing invalid text is rejected");
  check(!baseToDecimal("1", 1, &value), "parser rejects base below 2");
  check(!baseToDecimal("1", 37, &value), "parser rejects base above 36");
  check(!baseToDecimal(NULL, 10, &value), "null input is rejected");
  check(!baseToDecimal("1", 10, NULL), "null output pointer is rejected");

  check(baseToDecimal("9223372036854775807", 10, &value) &&
        value == LLONG_MAX, "maximum signed value parses");
  check(baseToDecimal("-9223372036854775808", 10, &value) &&
        value == LLONG_MIN, "minimum signed value parses");
  check(!baseToDecimal("9223372036854775808", 10, &value),
        "positive overflow is rejected");
  check(!baseToDecimal("-9223372036854775809", 10, &value),
        "negative overflow is rejected");

  for (unsigned int base = 2; base <= 36; base++) {
    checkRoundTrip(LLONG_MIN, base);
    checkRoundTrip(-1234567, base);
    checkRoundTrip(-1, base);
    checkRoundTrip(0, base);
    checkRoundTrip(1, base);
    checkRoundTrip(1234567, base);
    checkRoundTrip(LLONG_MAX, base);
  }

  printf("%d checks, %d failures\n", checks, failures);
  return failures == 0 ? EXIT_SUCCESS : EXIT_FAILURE;
}

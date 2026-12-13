#include "asgn4.h"
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>

int convertHexToDec(char hexNum[]);

int main (){

  convertDecToBin(0);

  const char *n = "1111111111111111";
  int decNum = convertBinToDec(n);
  printf("%d\n", decNum);

  convertDecToHex(255);

  char hexNum[] = "0x0, 0x0,0x0, 0x0";
  printf("%d\n",convertHexToDec(hexNum));
  return 0;
}

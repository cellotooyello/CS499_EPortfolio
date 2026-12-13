#ifndef __asgn4__
#define __asgn4__

#include <string.h>
#include <stdio.h>
#include <math.h>
#include <stdlib.h>

//reference used below
//https://www.geeksforgeeks.org/c-decimal-to-binary/?ref=gcse

void convertDecToBin(int n){
  //array to store binary number
  int binaryNum[32];
  //initialize binaryNum to all zeros
  for (int i = 0; i < 16; i++) {
        binaryNum[i] = 0;
    }
  
  int i = 15; // Start from the rightmost bit (bit 15)
  //convert decimal to binary
  while (n > 0 && i >= 0) {
    binaryNum[i] = n % 2;
    n = n/2;
    i--;
  }

  for (int j = 0; j < 16; j++){
  printf("%d", binaryNum[j]);
  }
  printf("\n");
}

int convertBinToDec(const char *n){

  int dec = 0;
  int base = 1;
  //calculate length of binary string
  int length = strlen(n);
  //iterate through string in reverse order
  for (int i = length - 1; i >= 0; i--) {
        if (n[i] == '1') {
            dec += base;
        }
        //double base for next binary digit
        base *= 2;
    }

    return dec;
  }
//reference to code below
//https://www.geeksforgeeks.org/c-program-for-decimal-to-hexadecimal-conversion/
void convertDecToHex(int n){
  int i = 0;
  int j, temp;
  char hexNum[100];

  if (n == 0){
    printf("0\n");
    return;
  }

  while (n != 0){
    temp = n % 16;
//converts Decimal # into hexidecimal #
    if (temp < 10)
      hexNum[i] = temp + 48;
    else
      hexNum[i] = temp + 55;
      i++;
    n = n / 16;
  }
  printf("0x"); //prints prefix
  //print the hexidecimal #
for (j = i - 1; j >= 0; j--)
  printf("%c", hexNum[j]);
  printf("\n");
}

//reference for bottom code below
//https://www.geeksforgeeks.org/program-for-hexadecimal-to-decimal/?ref=gcse
int convertHexToDec(char hexNum[]) {

      int len = strlen(hexNum);
//initialize base to 1
      int base = 1;
      int decNum = 0;
      int startIndex = 0;

      if (len >= 2 && hexNum[0] == '0' && (hexNum[1] == 'x' || hexNum[1] == 'X')) {
          startIndex = 2; // Skip the "0x" prefix
      }

//Extracting characters as digits from last character
      for (int i = len - 1; i >= 0; i--) {
        //if lies between 0-9 convert by subtracting 48 from ASCII value
          if (hexNum[i] >= '0' && hexNum[i] <= '9') {
              decNum += (hexNum[i] - 48) * base;
              //increment base by power
              base = base * 16;
          }
          else if (hexNum[i] >= 'A' && hexNum[i] <= 'F') {
              decNum += (hexNum[i] - 55) * base;
              base = base * 16;
          }
      }
      return decNum;
  }

#endif

CC = gcc
CFLAGS = -std=c11 -Wall -Wextra -pedantic
PROGRAM = asgn4
TEST_PROGRAM = test_asgn4

ifeq ($(OS),Windows_NT)
EXEEXT = .exe
else
EXEEXT =
endif

build: $(PROGRAM).c asgn4.h
	$(CC) $(CFLAGS) $(PROGRAM).c -o $(PROGRAM)$(EXEEXT)

run: build
	./$(PROGRAM)$(EXEEXT)

test: $(PROGRAM).c test_asgn4.c asgn4.h
	$(CC) $(CFLAGS) -DASGN4_NO_MAIN $(PROGRAM).c test_asgn4.c -o $(TEST_PROGRAM)$(EXEEXT)
	./$(TEST_PROGRAM)$(EXEEXT)

ifeq ($(OS),Windows_NT)
clean:
	if exist $(PROGRAM)$(EXEEXT) del /Q $(PROGRAM)$(EXEEXT)
	if exist $(TEST_PROGRAM)$(EXEEXT) del /Q $(TEST_PROGRAM)$(EXEEXT)
else
clean:
	rm -f $(PROGRAM)$(EXEEXT) $(TEST_PROGRAM)$(EXEEXT)
endif

.PHONY: build run test clean

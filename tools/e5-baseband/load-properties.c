// SPDX-License-Identifier: MIT
typedef struct stream FILE;
extern FILE *fopen(const char *, const char *);
extern int fclose(FILE *);
extern char *fgets(char *, int, FILE *);
extern char *strchr(const char *, int);
extern unsigned long strlen(const char *);
extern int __system_property_area_init(void);
extern int __system_property_add(const char *, unsigned int, const char *, unsigned int);
extern const void *__system_property_find(const char *);
extern void _exit(int);

int load_properties(long argc, char **argv) {
    if (argc != 2) return 2;
    FILE *input = fopen(argv[1], "r");
    if (!input) return 2;
    __system_property_area_init();
    char line[4096];
    while (fgets(line, sizeof(line), input)) {
        char *end = strchr(line, '\n');
        char *separator = strchr(line, '=');
        if (end) *end = '\0';
        if (!separator || line[0] == '#') continue;
        *separator++ = '\0';
        if (__system_property_add(line, strlen(line), separator, strlen(separator))) return 1;
    }
    fclose(input);
    return __system_property_find("ro.vendor.radio.modemtype") ? 0 : 1;
}
__asm__(".global _start\n"
        "_start:\n"
        "ldr x0, [sp]\n"
        "add x1, sp, #8\n"
        "bl load_properties\n"
        "bl _exit\n");

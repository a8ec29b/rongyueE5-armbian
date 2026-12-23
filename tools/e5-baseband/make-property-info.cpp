// SPDX-License-Identifier: MIT
#include <fstream>
#include <iostream>
#include <iterator>
#include <string>
#include <vector>
#include <property_info_serializer/property_info_serializer.h>

int main(int argc, char** argv) {
    using namespace android::properties;
    if (argc < 3) return 2;
    std::vector<PropertyInfoEntry> entries;
    std::vector<std::string> errors;
    for (int i = 2; i < argc; ++i) {
        std::ifstream input(argv[i]);
        if (!input) return 2;
        std::string content{std::istreambuf_iterator<char>{input}, {}};
        ParsePropertyInfoFile(content, false, &entries, &errors);
    }
    for (const auto& err : errors) std::cerr << err << '\n';
    if (!errors.empty()) return 1;
    std::string data, error;
    if (!BuildTrie(entries, "u:object_r:default_prop:s0", "string", &data, &error)) {
        std::cerr << error << '\n';
        return 1;
    }
    std::ofstream output(argv[1], std::ios::binary);
    output.write(data.data(), data.size());
    return output ? 0 : 1;
}

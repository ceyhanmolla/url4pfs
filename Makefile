.PHONY: install build run clean

install:
	npm install

build:
	./build.sh

run:
	@cd build && python3 -m http.server 8000 || python3 -m http.server 8080

clean:
	rm -rf build node_modules

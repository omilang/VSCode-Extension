import { basename, dirname } from 'path';
import * as vscode from 'vscode';

const MODULE_IMPORTS = [
  { id: 'system', path: 'omi:system', alias: 'sys', description: 'OS interaction, environment variables, and process control.' },
  { id: 'files', path: 'omi:files', alias: 'fs', description: 'File and directory operations.' },
  { id: 'paths', path: 'omi:paths', alias: 'p', description: 'Path utility helpers.' },
  { id: 'time', path: 'omi:time', alias: 't', description: 'Time formatting, parsing, and timestamps.' },
  { id: 'math', path: 'omi:math', alias: 'm', description: 'Math functions and constants.' },
  { id: 'json', path: 'omi:json', alias: 'json', description: 'JSON parsing and file helpers.' },
  { id: 'http', path: 'omi:http', alias: 'http', description: 'HTTP requests and downloads.' },
  { id: 'txt', path: 'omi:txt', alias: 'txt', description: 'Text file read/write operations.' },
  { id: 'string', path: 'omi:string', alias: 'str', description: 'String manipulation utilities.' },
  { id: 'dict', path: 'omi:dict', alias: 'dict', description: 'Dictionary helpers for lookup, mutation, keys, and values.' },
  { id: 'regex', path: 'omi:regex', alias: 'rx', description: 'Regular expression matching and replacement.' },
  { id: 'color', path: 'omi:color', alias: 'color', description: 'ANSI color/style helpers and terminal color controls.' },
  { id: 'python', path: 'omi:python', alias: 'py', description: 'Python interop bridge: import modules, call members, and eval code.' },
  { id: 'log', path: 'omi:log', alias: 'log', description: 'Structured logging utilities and file logging.' },
];

const USE_FLAGS_COMMON = ['debug', 'eval', 'json', 'fix', 'failfast', 'level', 'rules', 'config'];
const USE_FLAGS_TEST = [...USE_FLAGS_COMMON, 'save'];
const USE_LEVEL_VALUES = ['error', 'warning', 'style', 'security'];
const OFF_FEATURES = ['types', 'async', 'lint', 'echo'];

const GLOBAL_ITEMS = [
  {
    label: 'print',
    insertText: 'print(${1:value})',
    detail: 'Built-in function',
    documentation: 'Prints a value without adding a newline.',
    signature: 'print(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'println',
    insertText: 'println(${1:value})',
    detail: 'Built-in function',
    documentation: 'Prints a value and ends with a newline by default. Optional second argument overrides the ending.',
    signature: 'println(value: every, [end: every])',
    parameters: ['value: every', '[end: every]'],
  },
  {
    label: 'output',
    insertText: 'output(${1:first}, ${2:second})',
    detail: 'Built-in function',
    documentation: 'Prints multiple values separated by spaces.',
    signature: 'output(...values: every)',
    parameters: ['...values: every'],
  },
  {
    label: 'reprint',
    insertText: 'reprint(${1:value})',
    detail: 'Built-in function',
    documentation: 'Returns the string form of a value without printing it.',
    signature: 'reprint(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'input',
    insertText: 'input(${1:""})',
    detail: 'Built-in function',
    documentation: 'Reads user input as a string. The optional prompt defaults to `">>> "`.',
    signature: 'input([prompt: string])',
    parameters: ['[prompt: string]'],
  },
  {
    label: 'cancel',
    insertText: 'cancel(${1:target})',
    detail: 'Built-in function',
    documentation: 'Cancels a future or an async group.',
    signature: 'cancel(target: future|every)',
    parameters: ['target: future|every'],
  },
  {
    label: 'len',
    insertText: 'len(${1:value})',
    detail: 'Built-in function',
    documentation: 'Returns the length of a list, string, or dict-like value.',
    signature: 'len(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'range',
    insertText: 'range(${1:stop})',
    detail: 'Built-in function',
    documentation: 'Returns an array of integers. range(stop), range(start, stop), or range(start, stop, step).',
    signature: 'range(stop: int) / range(start: int, stop: int) / range(start: int, stop: int, step: int)',
    parameters: ['start: int', 'stop: int', '[step: int]'],
  },
  {
    label: 'append',
    insertText: 'append(${1:list}, ${2:value})',
    detail: 'Built-in function',
    documentation: 'Appends a value to an array.',
    signature: 'append(list: array, value: every)',
    parameters: ['list: array', 'value: every'],
  },
  {
    label: 'pop',
    insertText: 'pop(${1:list}, ${2:index})',
    detail: 'Built-in function',
    documentation: 'Removes an element from an array by index.',
    signature: 'pop(list: array, index: int)',
    parameters: ['list: array', 'index: int'],
  },
  {
    label: 'extend',
    insertText: 'extend(${1:list}, ${2:other})',
    detail: 'Built-in function',
    documentation: 'Extends one array with another.',
    signature: 'extend(list: array, other: array)',
    parameters: ['list: array', 'other: array'],
  },
  {
    label: 'insert',
    insertText: 'insert(${1:list}, ${2:index}, ${3:value})',
    detail: 'Built-in function',
    documentation: 'Inserts a value into an array at the given index.',
    signature: 'insert(list: array, index: int, value: every)',
    parameters: ['list: array', 'index: int', 'value: every'],
  },
  {
    label: 'remove',
    insertText: 'remove(${1:list}, ${2:value})',
    detail: 'Built-in function',
    documentation: 'Removes the first matching value from an array and returns whether anything was removed.',
    signature: 'remove(list: array, value: every)',
    parameters: ['list: array', 'value: every'],
  },
  {
    label: 'contains',
    insertText: 'contains(${1:list}, ${2:value})',
    detail: 'Built-in function',
    documentation: 'Returns true if an array contains a value.',
    signature: 'contains(list: array, value: every)',
    parameters: ['list: array', 'value: every'],
  },
  {
    label: 'index_of',
    insertText: 'index_of(${1:list}, ${2:value})',
    detail: 'Built-in function',
    documentation: 'Returns the index of the first matching array value, or -1.',
    signature: 'index_of(list: array, value: every)',
    parameters: ['list: array', 'value: every'],
  },
  {
    label: 'slice',
    insertText: 'slice(${1:list}, ${2:start}, ${3:end})',
    detail: 'Built-in function',
    documentation: 'Returns a new array containing items from start to end.',
    signature: 'slice(list: array, start: int, end: int)',
    parameters: ['list: array', 'start: int', 'end: int'],
  },
  {
    label: 'reverse',
    insertText: 'reverse(${1:list})',
    detail: 'Built-in function',
    documentation: 'Reverses an array in place.',
    signature: 'reverse(list: array)',
    parameters: ['list: array'],
  },
  {
    label: 'sort',
    insertText: 'sort(${1:list})',
    detail: 'Built-in function',
    documentation: 'Sorts an array of comparable same-type values in place.',
    signature: 'sort(list: array)',
    parameters: ['list: array'],
  },
  {
    label: 'clear',
    insertText: 'clear()',
    detail: 'Built-in function',
    documentation: 'Clears the console output.',
    signature: 'clear()',
    parameters: [],
  },
  {
    label: 'eval',
    insertText: 'eval(${1:code})',
    detail: 'Built-in function',
    documentation: 'Evaluates Omi code dynamically. Requires `@use eval`.',
    signature: 'eval(code: string)',
    parameters: ['code: string'],
  },
  {
    label: 'is_number',
    insertText: 'is_number(${1:value})',
    detail: 'Type check',
    documentation: 'Checks whether the value is a number.',
    signature: 'is_number(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'is_int',
    insertText: 'is_int(${1:value})',
    detail: 'Type check',
    documentation: 'Checks whether the value is an integer.',
    signature: 'is_int(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'is_float',
    insertText: 'is_float(${1:value})',
    detail: 'Type check',
    documentation: 'Checks whether the value is a float.',
    signature: 'is_float(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'is_bool',
    insertText: 'is_bool(${1:value})',
    detail: 'Type check',
    documentation: 'Checks whether the value is a boolean.',
    signature: 'is_bool(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'is_string',
    insertText: 'is_string(${1:value})',
    detail: 'Type check',
    documentation: 'Checks whether the value is a string.',
    signature: 'is_string(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'is_array',
    insertText: 'is_array(${1:value})',
    detail: 'Type check',
    documentation: 'Checks whether the value is an array.',
    signature: 'is_array(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'is_dict',
    insertText: 'is_dict(${1:value})',
    detail: 'Type check',
    documentation: 'Checks whether the value is a dict.',
    signature: 'is_dict(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'is_function',
    insertText: 'is_function(${1:value})',
    detail: 'Type check',
    documentation: 'Checks whether the value is callable.',
    signature: 'is_function(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'is_null',
    insertText: 'is_null(${1:value})',
    detail: 'Type check',
    documentation: 'Checks whether the value is `null`. Returns `false` for `void`.',
    signature: 'is_null(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'typeof',
    insertText: 'typeof(${1:value})',
    detail: 'Built-in function',
    documentation: 'Returns the type name as a string: `"int"`, `"float"`, `"string"`, `"bool"`, `"array"`, `"dict"`, `"call"`, `"null"`, `"void"`.',
    signature: 'typeof(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'to_string',
    insertText: 'to_string(${1:value})',
    detail: 'Built-in function',
    documentation: 'Converts a value to string.',
    signature: 'to_string(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'to_int',
    insertText: 'to_int(${1:value})',
    detail: 'Built-in function',
    documentation: 'Converts a value to int.',
    signature: 'to_int(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'to_float',
    insertText: 'to_float(${1:value})',
    detail: 'Built-in function',
    documentation: 'Converts a value to float.',
    signature: 'to_float(value: every)',
    parameters: ['value: every'],
  },
  {
    label: 'to_bool',
    insertText: 'to_bool(${1:value})',
    detail: 'Built-in function',
    documentation: 'Converts a value to bool.',
    signature: 'to_bool(value: every)',
    parameters: ['value: every'],
  },
];

const MODULE_MEMBERS = {
  system: [
    { label: 'exec', insertText: 'exec(${1:command})', signature: 'exec(command: string | [string]): string | dict', parameters: ['command: string | [string]'], documentation: 'A string runs through the shell and returns its output. An array runs a program with arguments and returns a dictionary with stdout, stderr, and code.' },
    { label: 'env', insertText: 'env(${1:name})', signature: 'env(name: string)', documentation: 'Gets an environment variable value.' },
    { label: 'set_env', insertText: 'set_env(${1:name}, ${2:value})', signature: 'set_env(name: string, value: string)', documentation: 'Sets an environment variable.' },
    { label: 'platform', insertText: 'platform', signature: 'platform: string', documentation: 'Constant with the OS name.', kind: vscode.CompletionItemKind.Constant },
    { label: 'username', insertText: 'username', signature: 'username: string', documentation: 'Constant with the current username.', kind: vscode.CompletionItemKind.Constant },
    { label: 'cwd', insertText: 'cwd()', signature: 'cwd()', documentation: 'Returns the current working directory.' },
    { label: 'args', insertText: 'args()', signature: 'args()', documentation: 'Returns script launch arguments, excluding the script file name.' },
    { label: 'argv', insertText: 'argv()', signature: 'argv()', documentation: 'Returns the script file name followed by launch arguments.' },
    { label: 'parse_args', insertText: 'parse_args()', signature: 'parse_args([positionals: dict], [options: dict], [flags: dict], [description: string]): dict', parameters: ['[positionals: dict]', '[options: dict]', '[flags: dict]', '[description: string]'], documentation: 'Parses script arguments using dictionaries of argument names and descriptions.' },
    { label: 'stdout', insertText: 'stdout(${1:value})', signature: 'stdout(value: every, [suffix: string]): null', parameters: ['value: every', '[suffix: string]'], documentation: 'Writes a value to standard output. The suffix defaults to a newline.' },
    { label: 'stderr', insertText: 'stderr(${1:value})', signature: 'stderr(value: every, [suffix: string]): null', parameters: ['value: every', '[suffix: string]'], documentation: 'Writes a value to standard error. The suffix defaults to a newline.' },
    { label: 'exit', insertText: 'exit(${1:0})', signature: 'exit([code: int])', documentation: 'Exits the script. `code` is optional and defaults to `0`.' },
  ],
  files: [
    { label: 'cwd', insertText: 'cwd()', signature: 'cwd()', documentation: 'Returns the current working directory.' },
    { label: 'mkdir', insertText: 'mkdir(${1:path})', signature: 'mkdir(path: string, [parents: bool|number])', documentation: 'Creates a directory. `parents` is optional and defaults to `true`.' },
    { label: 'rm', insertText: 'rm(${1:path})', signature: 'rm(path: string)', documentation: 'Removes a file.' },
    { label: 'rmdir', insertText: 'rmdir(${1:path})', signature: 'rmdir(path: string)', documentation: 'Removes a directory recursively.' },
    { label: 'list', insertText: 'list()', signature: 'list([path: string])', documentation: 'Lists directory entries. `path` is optional and defaults to `"."`.' },
    { label: 'cp', insertText: 'cp(${1:src}, ${2:dst})', signature: 'cp(src: string, dst: string)', documentation: 'Copies a file or directory.' },
    { label: 'mv', insertText: 'mv(${1:src}, ${2:dst})', signature: 'mv(src: string, dst: string)', documentation: 'Moves or renames a file or directory.' },
    { label: 'size', insertText: 'size(${1:path})', signature: 'size(path: string): int', parameters: ['path: string'], documentation: 'Returns the size of a file in bytes.' },
    { label: 'open', insertText: 'open(${1:path}, ${2:"r"})', signature: 'open(path: string, [mode: string])', documentation: 'Opens a file and returns `fs.handle`.' },
    { label: 'close', insertText: 'close(${1:handle})', signature: 'close(handle: fs.handle)', documentation: 'Closes an opened file handle. Safe to call multiple times.' },
    { label: 'read', insertText: 'read(${1:handle})', signature: 'read(handle: fs.handle, [count: int])', documentation: 'Reads text from an opened handle. `count` is optional (default `-1`).' },
    { label: 'write', insertText: 'write(${1:handle}, ${2:data})', signature: 'write(handle: fs.handle, data: string)', documentation: 'Writes text to an opened handle and returns written length.' },
  ],
  paths: [
    { label: 'join', insertText: 'join(${1:["src", "file.omi"]})', signature: 'join(parts: [string])', documentation: 'Joins a list of path parts into a single path.' },
    { label: 'abs', insertText: 'abs(${1:path})', signature: 'abs(path: string)', documentation: 'Converts a path to an absolute path.' },
    { label: 'resource', insertText: 'resource(${1:path})', signature: 'resource(path: string): string', parameters: ['path: string'], documentation: 'Resolves a relative path from the directory of the current Omi source file.' },
    { label: 'exists', insertText: 'exists(${1:path})', signature: 'exists(path: string)', documentation: 'Checks whether a file or directory exists.' },
    { label: 'ext', insertText: 'ext(${1:path})', signature: 'ext(path: string)', documentation: 'Returns the file extension.' },
    { label: 'name', insertText: 'name(${1:path})', signature: 'name(path: string)', documentation: 'Returns the file name from a path.' },
  ],
  time: [
    { label: 'now', insertText: 'now()', signature: 'now()', documentation: 'Returns the current Unix timestamp.' },
    { label: 'format', insertText: 'format(${1:timestamp})', signature: 'format(timestamp: int, [fmt: string])', documentation: 'Formats a timestamp. `fmt` is optional.' },
    { label: 'parse', insertText: 'parse(${1:"2026-01-01 00:00:00"})', signature: 'parse(string: string, [fmt: string])', documentation: 'Parses a time string into a timestamp. `fmt` is optional.' },
    { label: 'sleep', insertText: 'sleep(${1:1})', signature: 'sleep(seconds: int|float)', documentation: 'Pauses execution for the specified number of seconds.' },
    { label: 'timezone', insertText: 'timezone()', signature: 'timezone()', documentation: 'Returns the timezone offset in hours.' },
  ],
  math: [
    { label: 'abs', insertText: 'abs(${1:n})', signature: 'abs(n: int|float)', documentation: 'Absolute value.' },
    { label: 'round', insertText: 'round(${1:n})', signature: 'round(n: int|float)', documentation: 'Rounds to the nearest integer.' },
    { label: 'floor', insertText: 'floor(${1:n})', signature: 'floor(n: int|float)', documentation: 'Rounds down.' },
    { label: 'ceil', insertText: 'ceil(${1:n})', signature: 'ceil(n: int|float)', documentation: 'Rounds up.' },
    { label: 'sqrt', insertText: 'sqrt(${1:n})', signature: 'sqrt(n: int|float)', documentation: 'Square root.' },
    { label: 'log', insertText: 'log(${1:n})', signature: 'log(n: int|float, [base: int|float])', documentation: 'Logarithm. `base` is optional; if omitted, the natural log is used.' },
    { label: 'exp', insertText: 'exp(${1:n})', signature: 'exp(n: int|float)', documentation: 'Exponential function (`e^n`).' },
    { label: 'min', insertText: 'min(${1:list})', signature: 'min(lst: [int|float])', documentation: 'Minimum value in a number list.' },
    { label: 'max', insertText: 'max(${1:list})', signature: 'max(lst: [int|float])', documentation: 'Maximum value in a number list.' },
    { label: 'random', insertText: 'random()', signature: 'random()', documentation: 'Random float in `[0.0, 1.0)`.' },
    { label: 'randint', insertText: 'randint(${1:a}, ${2:b})', signature: 'randint(a: int|float, b: int|float)', documentation: 'Random integer in the inclusive range `[a, b]`.' },
    { label: 'randfloat', insertText: 'randfloat(${1:a}, ${2:b})', signature: 'randfloat(a: int|float, b: int|float, [digits: int])', documentation: 'Random float; `digits` is optional.' },
    { label: 'choice', insertText: 'choice(${1:list})', signature: 'choice(lst: list)', documentation: 'Returns a random item from a list.' },
    { label: 'pi', insertText: 'pi', signature: 'pi', documentation: 'Mathematical constant π.', kind: vscode.CompletionItemKind.Constant },
    { label: 'e', insertText: 'e', signature: 'e', documentation: 'Mathematical constant e.', kind: vscode.CompletionItemKind.Constant },
    { label: 'inf', insertText: 'inf', signature: 'inf', documentation: 'Infinity constant.', kind: vscode.CompletionItemKind.Constant },
  ],
  json: [
    { label: 'parse', insertText: 'parse(${1:text})', signature: 'parse(text: string)', documentation: 'Parses a JSON string into an Omi value.' },
    { label: 'stringify', insertText: 'stringify(${1:value})', signature: 'stringify(value: every, [indent: int])', documentation: 'Serializes a value to JSON. `indent` is optional.' },
    { label: 'read', insertText: 'read(${1:path})', signature: 'read(path: string)', documentation: 'Reads and parses a JSON file.' },
    { label: 'write', insertText: 'write(${1:path}, ${2:value})', signature: 'write(path: string, value: every, [indent: int])', documentation: 'Writes a value to a JSON file. `indent` is optional.' },
    { label: 'append', insertText: 'append(${1:path}, ${2:value})', signature: 'append(path: string, value: every)', documentation: 'Appends a value to a JSON array file.' },
    { label: 'exists', insertText: 'exists(${1:path})', signature: 'exists(path: string)', documentation: 'Checks whether a JSON file exists.' },
  ],
  http: [
    { label: 'get', insertText: 'get(${1:url})', signature: 'get(url: string, [headers: dict])', documentation: 'Sends a GET request. `headers` is optional.' },
    { label: 'post', insertText: 'post(${1:url})', signature: 'post(url: string, [body: every], [headers: dict])', documentation: 'Sends a POST request with optional body and headers.' },
    { label: 'put', insertText: 'put(${1:url})', signature: 'put(url: string, [body: every], [headers: dict])', documentation: 'Sends a PUT request with optional body and headers.' },
    { label: 'patch', insertText: 'patch(${1:url})', signature: 'patch(url: string, [body: every], [headers: dict])', documentation: 'Sends a PATCH request with optional body and headers.' },
    { label: 'delete', insertText: 'delete(${1:url})', signature: 'delete(url: string, [headers: dict])', documentation: 'Sends a DELETE request. `headers` is optional.' },
    { label: 'request', insertText: 'request(${1:"GET"}, ${2:url})', signature: 'request(method: string, url: string, [body: every], [headers: dict])', documentation: 'Generic HTTP request.' },
    { label: 'download', insertText: 'download(${1:url}, ${2:path})', signature: 'download(url: string, path: string)', documentation: 'Downloads a file to disk.' },
    { label: 'upload', insertText: 'upload(${1:url}, ${2:path})', signature: 'upload(url: string, path: string, [field_name: string])', documentation: 'Uploads a file. `field_name` is optional and defaults to `"file"`.' },
  ],
  txt: [
    { label: 'read', insertText: 'read(${1:path})', signature: 'read(path: string, [encoding: string])', documentation: 'Reads a text file and returns its contents as a string.' },
    { label: 'write', insertText: 'write(${1:path}, ${2:content})', signature: 'write(path: string, content: string, [encoding: string])', documentation: 'Writes a string to a text file (overwrites).' },
    { label: 'append', insertText: 'append(${1:path}, ${2:content})', signature: 'append(path: string, content: string, [encoding: string])', documentation: 'Appends a string to a text file.' },
    { label: 'lines', insertText: 'lines(${1:path})', signature: 'lines(path: string, [encoding: string])', documentation: 'Returns file lines as list<string> with newlines stripped.' },
    { label: 'write_lines', insertText: 'write_lines(${1:path}, ${2:lines})', signature: 'write_lines(path: string, lines: list, [encoding: string])', documentation: 'Writes each list element as a line.' },
    { label: 'size', insertText: 'size(${1:path})', signature: 'size(path: string)', documentation: 'Returns file size in bytes.' },
    { label: 'exists', insertText: 'exists(${1:path})', signature: 'exists(path: string)', documentation: 'Returns true if the file exists.' },
    { label: 'backup', insertText: 'backup(${1:path})', signature: 'backup(path: string)', documentation: 'Creates a timestamped .bak copy; returns the backup path.' },
  ],
  string: [
    { label: 'len', insertText: 'len(${1:str})', signature: 'len(str: string)', documentation: 'Returns the number of characters.' },
    { label: 'slice', insertText: 'slice(${1:str}, ${2:start}, ${3:end})', signature: 'slice(str: string, start: int, end: int)', documentation: 'Returns a substring from start (inclusive) to end (exclusive).' },
    { label: 'split', insertText: 'split(${1:str}, ${2:delimiter})', signature: 'split(str: string, delimiter: string)', documentation: 'Splits the string by delimiter, returns list<string>.' },
    { label: 'join', insertText: 'join(${1:list}, ${2:delimiter})', signature: 'join(list: list, delimiter: string)', documentation: 'Joins list elements with the delimiter.' },
    { label: 'replace', insertText: 'replace(${1:str}, ${2:old}, ${3:new})', signature: 'replace(str: string, old: string, new: string, [count: int])', documentation: 'Replaces occurrences of old with new. count is optional (default: all).' },
    { label: 'trim', insertText: 'trim(${1:str})', signature: 'trim(str: string)', documentation: 'Strips leading and trailing whitespace.' },
    { label: 'trim_left', insertText: 'trim_left(${1:str})', signature: 'trim_left(str: string)', documentation: 'Strips leading whitespace.' },
    { label: 'trim_right', insertText: 'trim_right(${1:str})', signature: 'trim_right(str: string)', documentation: 'Strips trailing whitespace.' },
    { label: 'upper', insertText: 'upper(${1:str})', signature: 'upper(str: string)', documentation: 'Converts to uppercase.' },
    { label: 'lower', insertText: 'lower(${1:str})', signature: 'lower(str: string)', documentation: 'Converts to lowercase.' },
    { label: 'contains', insertText: 'contains(${1:str}, ${2:substring})', signature: 'contains(str: string, substring: string)', documentation: 'Returns true if the substring is found.' },
    { label: 'starts_with', insertText: 'starts_with(${1:str}, ${2:prefix})', signature: 'starts_with(str: string, prefix: string)', documentation: 'Returns true if str starts with prefix.' },
    { label: 'ends_with', insertText: 'ends_with(${1:str}, ${2:suffix})', signature: 'ends_with(str: string, suffix: string)', documentation: 'Returns true if str ends with suffix.' },
    { label: 'index_of', insertText: 'index_of(${1:str}, ${2:substring})', signature: 'index_of(str: string, substring: string)', documentation: 'Returns the index of the first match, or -1.' },
    { label: 'format', insertText: 'format(${1:template}, ${2:values})', signature: 'format(template: string, values: list|dict)', documentation: 'Replaces {} positionally (list) or {key} by name (dict).' },
    { label: 'repeat', insertText: 'repeat(${1:str}, ${2:count})', signature: 'repeat(str: string, count: int)', documentation: 'Repeats the string count times.' },
    { label: 'pad_left', insertText: 'pad_left(${1:str}, ${2:length})', signature: 'pad_left(str: string, length: int, [char: string])', documentation: 'Right-justifies string in a field of given length. char is optional (default: space).' },
    { label: 'pad_right', insertText: 'pad_right(${1:str}, ${2:length})', signature: 'pad_right(str: string, length: int, [char: string])', documentation: 'Left-justifies string in a field of given length. char is optional (default: space).' },
    { label: 'reverse', insertText: 'reverse(${1:str})', signature: 'reverse(str: string)', documentation: 'Reverses the string.' },
  ],
  dict: [
    { label: 'has', insertText: 'has(${1:dict}, ${2:key})', signature: 'has(dict: dict, key: string)', documentation: 'Returns true if the dictionary contains the key.' },
    { label: 'get', insertText: 'get(${1:dict}, ${2:key}, ${3:default})', signature: 'get(dict: dict, key: string, [default: every])', documentation: 'Returns a key value, or default/null when missing.' },
    { label: 'set', insertText: 'set(${1:dict}, ${2:key}, ${3:value})', signature: 'set(dict: dict, key: string, value: every)', documentation: 'Sets a key value and returns the dictionary.' },
    { label: 'delete', insertText: 'delete(${1:dict}, ${2:key})', signature: 'delete(dict: dict, key: string)', documentation: 'Deletes a key and returns whether it existed.' },
    { label: 'keys', insertText: 'keys(${1:dict})', signature: 'keys(dict: dict)', documentation: 'Returns dictionary keys as an array of strings.' },
    { label: 'values', insertText: 'values(${1:dict})', signature: 'values(dict: dict)', documentation: 'Returns dictionary values as an array.' },
  ],
  regex: [
    { label: 'test', insertText: 'test(${1:str}, ${2:pattern})', signature: 'test(str: string, pattern: string)', documentation: 'Returns true if the pattern matches anywhere in str.' },
    { label: 'match', insertText: 'match(${1:str}, ${2:pattern})', signature: 'match(str: string, pattern: string)', documentation: 'Returns the first match as a string, or null.' },
    { label: 'find_all', insertText: 'find_all(${1:str}, ${2:pattern})', signature: 'find_all(str: string, pattern: string)', documentation: 'Returns all non-overlapping matches as list<string>.' },
    { label: 'replace', insertText: 'replace(${1:str}, ${2:pattern}, ${3:replacement})', signature: 'replace(str: string, pattern: string, replacement: string)', documentation: 'Replaces all pattern matches with replacement.' },
    { label: 'split', insertText: 'split(${1:str}, ${2:pattern})', signature: 'split(str: string, pattern: string)', documentation: 'Splits str by the pattern, returns list<string>.' },
  ],
  color: [
    { label: 'red', insertText: 'red(${1:text})', signature: 'red(text: string)', documentation: 'Applies red foreground color.' },
    { label: 'green', insertText: 'green(${1:text})', signature: 'green(text: string)', documentation: 'Applies green foreground color.' },
    { label: 'yellow', insertText: 'yellow(${1:text})', signature: 'yellow(text: string)', documentation: 'Applies yellow foreground color.' },
    { label: 'blue', insertText: 'blue(${1:text})', signature: 'blue(text: string)', documentation: 'Applies blue foreground color.' },
    { label: 'magenta', insertText: 'magenta(${1:text})', signature: 'magenta(text: string)', documentation: 'Applies magenta foreground color.' },
    { label: 'cyan', insertText: 'cyan(${1:text})', signature: 'cyan(text: string)', documentation: 'Applies cyan foreground color.' },
    { label: 'white', insertText: 'white(${1:text})', signature: 'white(text: string)', documentation: 'Applies white foreground color.' },
    { label: 'black', insertText: 'black(${1:text})', signature: 'black(text: string)', documentation: 'Applies black foreground color.' },
    { label: 'bg_red', insertText: 'bg_red(${1:text})', signature: 'bg_red(text: string)', documentation: 'Applies red background color.' },
    { label: 'bg_green', insertText: 'bg_green(${1:text})', signature: 'bg_green(text: string)', documentation: 'Applies green background color.' },
    { label: 'bg_yellow', insertText: 'bg_yellow(${1:text})', signature: 'bg_yellow(text: string)', documentation: 'Applies yellow background color.' },
    { label: 'bg_blue', insertText: 'bg_blue(${1:text})', signature: 'bg_blue(text: string)', documentation: 'Applies blue background color.' },
    { label: 'bg_magenta', insertText: 'bg_magenta(${1:text})', signature: 'bg_magenta(text: string)', documentation: 'Applies magenta background color.' },
    { label: 'bg_cyan', insertText: 'bg_cyan(${1:text})', signature: 'bg_cyan(text: string)', documentation: 'Applies cyan background color.' },
    { label: 'bg_white', insertText: 'bg_white(${1:text})', signature: 'bg_white(text: string)', documentation: 'Applies white background color.' },
    { label: 'bg_black', insertText: 'bg_black(${1:text})', signature: 'bg_black(text: string)', documentation: 'Applies black background color.' },
    { label: 'bold', insertText: 'bold(${1:text})', signature: 'bold(text: string)', documentation: 'Applies bold style.' },
    { label: 'dim', insertText: 'dim(${1:text})', signature: 'dim(text: string)', documentation: 'Applies dim style.' },
    { label: 'italic', insertText: 'italic(${1:text})', signature: 'italic(text: string)', documentation: 'Applies italic style.' },
    { label: 'underline', insertText: 'underline(${1:text})', signature: 'underline(text: string)', documentation: 'Applies underline style.' },
    { label: 'blink', insertText: 'blink(${1:text})', signature: 'blink(text: string)', documentation: 'Applies blink style.' },
    { label: 'reverse', insertText: 'reverse(${1:text})', signature: 'reverse(text: string)', documentation: 'Applies reverse style.' },
    { label: 'hidden', insertText: 'hidden(${1:text})', signature: 'hidden(text: string)', documentation: 'Applies hidden style.' },
    { label: 'strikethrough', insertText: 'strikethrough(${1:text})', signature: 'strikethrough(text: string)', documentation: 'Applies strikethrough style.' },
    { label: 'rgb', insertText: 'rgb(${1:text}, ${2:255}, ${3:255}, ${4:255})', signature: 'rgb(text: string, r: number, g: number, b: number)', documentation: 'Applies RGB foreground color.' },
    { label: 'bg_rgb', insertText: 'bg_rgb(${1:text}, ${2:0}, ${3:0}, ${4:0})', signature: 'bg_rgb(text: string, r: number, g: number, b: number)', documentation: 'Applies RGB background color.' },
    { label: 'reset', insertText: 'reset(${1:text})', signature: 'reset(text: string)', documentation: 'Ensures style reset after text.' },
    { label: 'clear', insertText: 'clear()', signature: 'clear()', documentation: 'Clears terminal output when ANSI is enabled.' },
    { label: 'enable', insertText: 'enable()', signature: 'enable()', documentation: 'Enables ANSI colors globally.' },
    { label: 'disable', insertText: 'disable()', signature: 'disable()', documentation: 'Disables ANSI colors globally.' },
    { label: 'success', insertText: 'success(${1:text})', signature: 'success(text: string)', documentation: 'Applies success preset formatting.' },
    { label: 'error', insertText: 'error(${1:text})', signature: 'error(text: string)', documentation: 'Applies error preset formatting.' },
    { label: 'warning', insertText: 'warning(${1:text})', signature: 'warning(text: string)', documentation: 'Applies warning preset formatting.' },
    { label: 'info', insertText: 'info(${1:text})', signature: 'info(text: string)', documentation: 'Applies info preset formatting.' },
    { label: 'question', insertText: 'question(${1:text})', signature: 'question(text: string)', documentation: 'Applies question preset formatting.' },
    { label: 'supported', insertText: 'supported', signature: 'supported: bool', documentation: 'True when terminal ANSI colors are supported.', kind: vscode.CompletionItemKind.Constant },
    { label: 'RED', insertText: 'RED', signature: 'RED: string', documentation: 'ANSI foreground red constant.', kind: vscode.CompletionItemKind.Constant },
    { label: 'GREEN', insertText: 'GREEN', signature: 'GREEN: string', documentation: 'ANSI foreground green constant.', kind: vscode.CompletionItemKind.Constant },
    { label: 'YELLOW', insertText: 'YELLOW', signature: 'YELLOW: string', documentation: 'ANSI foreground yellow constant.', kind: vscode.CompletionItemKind.Constant },
    { label: 'BLUE', insertText: 'BLUE', signature: 'BLUE: string', documentation: 'ANSI foreground blue constant.', kind: vscode.CompletionItemKind.Constant },
    { label: 'MAGENTA', insertText: 'MAGENTA', signature: 'MAGENTA: string', documentation: 'ANSI foreground magenta constant.', kind: vscode.CompletionItemKind.Constant },
    { label: 'CYAN', insertText: 'CYAN', signature: 'CYAN: string', documentation: 'ANSI foreground cyan constant.', kind: vscode.CompletionItemKind.Constant },
    { label: 'WHITE', insertText: 'WHITE', signature: 'WHITE: string', documentation: 'ANSI foreground white constant.', kind: vscode.CompletionItemKind.Constant },
    { label: 'BLACK', insertText: 'BLACK', signature: 'BLACK: string', documentation: 'ANSI foreground black constant.', kind: vscode.CompletionItemKind.Constant },
    { label: 'RESET', insertText: 'RESET', signature: 'RESET: string', documentation: 'ANSI reset constant.', kind: vscode.CompletionItemKind.Constant },
    { label: 'BOLD', insertText: 'BOLD', signature: 'BOLD: string', documentation: 'ANSI bold style constant.', kind: vscode.CompletionItemKind.Constant },
    { label: 'UNDERLINE', insertText: 'UNDERLINE', signature: 'UNDERLINE: string', documentation: 'ANSI underline style constant.', kind: vscode.CompletionItemKind.Constant },
  ],
  python: [
    { label: 'import', insertText: 'import(${1:"math"})', signature: 'import(name: string)', documentation: 'Imports a Python module and returns a py.lib wrapper.' },
    { label: 'call', insertText: 'call(${1:lib}, ${2:"member"}, ${3:arg})', signature: 'call(lib: py.lib, member: string, ...args: every)', documentation: 'Calls a Python module/object member with converted arguments.' },
    { label: 'eval', insertText: 'eval(${1:"1 + 2"})', signature: 'eval(code: string)', documentation: 'Executes/evaluates Python code string and returns converted result.' },
  ],
  log: [
    { label: 'debug', insertText: 'debug(${1:message})', signature: 'debug([message: string])', documentation: 'Writes a DEBUG log message.' },
    { label: 'info', insertText: 'info(${1:message})', signature: 'info([message: string])', documentation: 'Writes an INFO log message.' },
    { label: 'warning', insertText: 'warning(${1:message})', signature: 'warning([message: string])', documentation: 'Writes a WARNING log message.' },
    { label: 'error', insertText: 'error(${1:message})', signature: 'error([message: string])', documentation: 'Writes an ERROR log message.' },
    { label: 'critical', insertText: 'critical(${1:message})', signature: 'critical([message: string])', documentation: 'Writes a CRITICAL log message.' },
    { label: 'set_level', insertText: 'set_level(${1:"INFO"})', signature: 'set_level(level: string)', documentation: 'Sets log level: DEBUG, INFO, WARNING, ERROR, CRITICAL.' },
    { label: 'set_file', insertText: 'set_file(${1:path}, ${2:"append"})', signature: 'set_file(path: string, [mode: string])', documentation: 'Enables file logging with mode append/write.' },
    { label: 'rotate', insertText: 'rotate(max_size=${1:"10MB"}, backup_count=${2:3})', signature: 'rotate([max_size: string], [backup_count: number])', documentation: 'Enables rotating file logs.' },
    { label: 'with_context', insertText: 'with_context(${1:{"request_id": "req-1"}})', signature: 'with_context(data: dict)', documentation: 'Adds shared context fields to logs.' },
    { label: 'json_mode', insertText: 'json_mode()', signature: 'json_mode()', documentation: 'Enables JSON log output.' },
    { label: 'trace', insertText: 'trace()', signature: 'trace()', documentation: 'Logs and returns current source location.' },
  ],
};

const KEYWORDS = [
  'var',
  'const',
  'and',
  'or',
  'in',
  'is',
  'isnt',
  'if',
  'elif',
  'else',
  'try',
  'catch',
  'throw',
  'final',
  'match',
  'case',
  'for',
  'to',
  'step',
  'while',
  'async',
  'defer',
  'func',
  'end',
  'return',
  'continue',
  'break',
  'import',
  'as',
  'use',
  'set',
  'type',
  'enum',
  'trait',
];

const KEYWORD_SNIPPETS = [
  { label: 'var (snippet)', snippet: 'var ${1:name}: ${2:int} = ${3:value}', detail: 'Omi variable snippet', documentation: 'Creates a typed variable declaration.' },
  { label: 'const (snippet)', snippet: 'const ${1:NAME}: ${2:int} = ${3:value}', detail: 'Omi constant snippet', documentation: 'Creates a typed constant declaration.' },
  { label: 'compound assignment (snippet)', snippet: '${1:name} ${2|+=,-=,*=,/=,%=|} ${3:value}', detail: 'Omi assignment snippet', documentation: 'Updates a variable or subscript target with an arithmetic compound assignment.' },
  { label: 'subscript assignment (snippet)', snippet: '${1:target}[${2:index}] = ${3:value}', detail: 'Omi assignment snippet', documentation: 'Assigns an array element or dictionary key.' },
  { label: 'slice (snippet)', snippet: '${1:value}[${2:start}:${3:end}]', detail: 'Omi slice snippet', documentation: 'Creates a list or string slice.' },
  { label: 'type (snippet)', snippet: 'type ${1:Name} = ${2:int | string}', detail: 'Omi type alias snippet', documentation: 'Creates a type alias.' },
  { label: 'enum (snippet)', snippet: 'enum ${1:Name} = {\n  ${2:Variant},\n  ${3:Another(${4:T})}\n}', detail: 'Omi enum snippet', documentation: 'Creates an enum/tagged union.' },
  { label: 'trait (snippet)', snippet: 'trait ${1:Name} = {\n  func ${2:method}(): ${3:void}\n}', detail: 'Omi trait snippet', documentation: 'Creates a trait definition.' },
  { label: 'if (snippet)', snippet: 'if ${1:condition}\n  $0\nend', detail: 'Omi if snippet', documentation: 'Creates an if block.' },
  { label: 'for (snippet)', snippet: 'for ${1:i} = ${2:0} to ${3:10} step ${4:1}\n  $0\nend', detail: 'Omi for snippet', documentation: 'Creates a for loop.' },
  { label: 'for in (snippet)', snippet: 'for ${1:item} in ${2:items}\n  $0\nend', detail: 'Omi for snippet', documentation: 'Iterates over a collection.' },
  { label: 'while (snippet)', snippet: 'while ${1:condition}\n  $0\nend', detail: 'Omi while snippet', documentation: 'Creates a while loop.' },
  { label: 'defer (snippet)', snippet: 'defer ${1:cleanup_call()}', detail: 'Omi defer snippet', documentation: 'Registers cleanup action for current scope.' },
  { label: 'func (snippet)', snippet: 'func ${1:name}(${2:arg}: ${3:int}): ${4:void}\n  $0\nend', detail: 'Omi function snippet', documentation: 'Creates a function.' },
  { label: 'async func (snippet)', snippet: 'async func ${1:name}(${2:arg}: ${3:int}): ${4:void}\n  $0\nend', detail: 'Omi async function snippet', documentation: 'Creates an async function.' },
  { label: 'async group (snippet)', snippet: 'async ${1:groupName}(timeout: ${2:0.25}):\n  $0\nend', detail: 'Omi async group snippet', documentation: 'Creates an async group with an optional timeout.' },
  { label: 'try/catch (snippet)', snippet: 'try\n  ${1:// code}\ncatch ${2:err}\n  ${3:// handle}\nend', detail: 'Omi try/catch snippet', documentation: 'Creates a try/catch block.' },
  { label: 'try/catch/final (snippet)', snippet: 'try\n  ${1:// code}\ncatch ${2:err}\n  ${3:// handle}\nfinal\n  $0\nend', detail: 'Omi try/catch/final snippet', documentation: 'Creates a try/catch/final block.' },
  { label: 'throw (snippet)', snippet: 'throw ${1:"message"}', detail: 'Omi throw snippet', documentation: 'Raises a runtime error with a custom message.' },
  { label: 'match (snippet)', snippet: 'match ${1:value}\n  case ${2:_}\n    $0\nend', detail: 'Omi match snippet', documentation: 'Creates a match/case block.' },
  { label: 'case (snippet)', snippet: 'case ${1:pattern}\n  $0', detail: 'Omi case snippet', documentation: 'Creates a case branch.' },
];

const DIRECTIVES = {
  import: 'Imports a module under an alias.',
  use: 'Enables or configures an Omi option.',
  off: 'Disables an Omi feature.',
  set: 'Defines a substitution or a module member alias.',
};

const TEST_SNIPPETS = [
  { label: 'suite', snippet: 'suite "${1:name}"\n  $0\nend', detail: 'Omi test snippet', documentation: 'Creates a test suite.' },
  { label: 'test', snippet: 'test "${1:description}"\n  $0\nend', detail: 'Omi test snippet', documentation: 'Creates a test case.' },
  { label: 'async test', snippet: 'async test "${1:description}"\n  $0\nend', detail: 'Omi test snippet', documentation: 'Creates an async test case.' },
  { label: 'skip test', snippet: 'skip test "${1:description}"\n  $0\nend', detail: 'Omi test snippet', documentation: 'Creates a skipped test case.' },
  { label: 'before', snippet: 'before\n  $0\nend', detail: 'Omi test snippet', documentation: 'Creates a suite before hook.' },
  { label: 'after', snippet: 'after\n  $0\nend', detail: 'Omi test snippet', documentation: 'Creates a suite after hook.' },
  { label: 'before_each', snippet: 'before_each\n  $0\nend', detail: 'Omi test snippet', documentation: 'Creates a before_each hook.' },
  { label: 'after_each', snippet: 'after_each\n  $0\nend', detail: 'Omi test snippet', documentation: 'Creates an after_each hook.' },
  { label: 'expect', snippet: 'expect ${1:condition}', detail: 'Omi test snippet', documentation: 'Asserts that an expression is truthy.' },
  { label: 'expect with message', snippet: 'expect ${1:condition} ~ "${2:message}"', detail: 'Omi test snippet', documentation: 'Asserts with a custom failure message.' },
];

const USE_AS_KEYWORDS = [
  { label: 'as', detail: 'Omi @use keyword' },
];

const USE_CONFIG_VALUE_HINTS = [
  { label: 'as "./.omilint"', detail: 'Omi @use config value' },
];

const USE_CONFIG_VALUE_ONLY_HINTS = [
  { label: '"./.omilint"', detail: 'Omi @use config value' },
];

const USE_SAVE_VALUE_HINTS = [
  { label: 'as "report.json"', detail: 'Omi @use save value (test only)' },
];

const USE_SAVE_VALUE_ONLY_HINTS = [
  { label: '"report.json"', detail: 'Omi @use save value (test only)' },
];

const USE_RULES_VALUE_HINTS = [
  { label: 'as "undefined-var,unused-var"', detail: 'Omi @use rules value' },
];

const USE_RULES_VALUE_ONLY_HINTS = [
  { label: '"undefined-var,unused-var"', detail: 'Omi @use rules value' },
];

function createSnippetCompletion(label, snippet, detail, documentation) {
  const item = new vscode.CompletionItem(label, vscode.CompletionItemKind.Snippet);
  item.insertText = new vscode.SnippetString(snippet);
  item.detail = detail;
  item.documentation = new vscode.MarkdownString(documentation);
  return item;
}

function createFunctionCompletion(entry, prefix = '') {
  const kind = entry.kind || vscode.CompletionItemKind.Function;
  const item = new vscode.CompletionItem(entry.label, kind);
  item.insertText = entry.insertText ? new vscode.SnippetString(entry.insertText) : entry.label;
  item.detail = prefix ? `${prefix}${entry.signature}` : entry.signature || entry.detail || entry.label;
  item.documentation = new vscode.MarkdownString(entry.documentation || '');
  return item;
}

function createKeywordCompletion(keyword) {
  const item = new vscode.CompletionItem(keyword, vscode.CompletionItemKind.Keyword);
  item.insertText = keyword;
  item.detail = 'Omi keyword';
  return item;
}

function getDirectiveCompletions(position: vscode.Position, prefix: string, suffix: string) {
  const start = position.translate(0, -prefix.length);
  const end = position.translate(0, suffix.length);
  return Object.entries(DIRECTIVES).map(([keyword, documentation]) => {
    const item = createKeywordCompletion(keyword);
    item.detail = 'Omi directive';
    item.documentation = documentation;
    item.range = {
      inserting: new vscode.Range(start, position),
      replacing: new vscode.Range(start, end),
    };
    return item;
  });
}

const GENERAL_COMPLETIONS = [
  ...KEYWORDS.map((keyword) => createKeywordCompletion(keyword)),
  ...KEYWORD_SNIPPETS.map((entry) => createSnippetCompletion(entry.label, entry.snippet, entry.detail, entry.documentation)),
  ...GLOBAL_ITEMS.map((entry) => createFunctionCompletion(entry)),
  new vscode.CompletionItem('true', vscode.CompletionItemKind.Keyword),
  new vscode.CompletionItem('false', vscode.CompletionItemKind.Keyword),
  new vscode.CompletionItem('null', vscode.CompletionItemKind.Keyword),
];

// OmiLint config completions
const OMILINT_CONFIG_KEYS = [
  { label: 'level', detail: 'Lint severity level', documentation: 'Valid values: error, warning, style, security' },
  { label: 'max_line_length', detail: 'Maximum line length', documentation: 'Integer value, e.g., 100' },
  { label: 'exclude', detail: 'Exclude patterns', documentation: 'Comma-separated glob patterns' },
];

const OMILINT_GENERAL_VALUES = [
  { label: 'error', detail: '[general] level value' },
  { label: 'warning', detail: '[general] level value' },
  { label: 'style', detail: '[general] level value' },
  { label: 'security', detail: '[general] level value' },
];

const OMILINT_RULE_VALUES = [
  { label: 'error', detail: '[rules] severity' },
  { label: 'warning', detail: '[rules] severity' },
  { label: 'style', detail: '[rules] severity' },
  { label: 'security', detail: '[rules] severity' },
  { label: 'true', detail: '[rules] enable rule' },
  { label: 'false', detail: '[rules] disable rule' },
];

const OMILINT_RULE_KEYS = [
  { label: 'undefined-var', detail: 'Rule name' },
  { label: 'type-mismatch', detail: 'Rule name' },
  { label: 'const-reassign', detail: 'Rule name' },
  { label: 'missing-return', detail: 'Rule name' },
  { label: 'invalid-import', detail: 'Rule name' },
  { label: 'duplicate-param', detail: 'Rule name' },
  { label: 'unreachable-code', detail: 'Rule name' },
  { label: 'unused-var', detail: 'Rule name' },
  { label: 'unused-import', detail: 'Rule name' },
  { label: 'prefer-const', detail: 'Rule name' },
  { label: 'no-shadow', detail: 'Rule name' },
  { label: 'naming-convention', detail: 'Rule name' },
  { label: 'max-line-length', detail: 'Rule name' },
  { label: 'trailing-whitespace', detail: 'Rule name' },
  { label: 'spacing-operators', detail: 'Rule name' },
  { label: 'empty-lines', detail: 'Rule name' },
  { label: 'eval-usage', detail: 'Rule name' },
  { label: 'unsafe-import', detail: 'Rule name' },
  { label: 'hardcoded-secret', detail: 'Rule name' },
  { label: 'division-by-zero-risk', detail: 'Rule name' },
  { label: 'prefer-nullable', detail: 'Rule name' },
];

const OMILINT_AUTOFIX_KEYS = [
  { label: 'enabled', detail: 'Enable/disable auto-fix', documentation: 'Valid values: true, false' },
  { label: 'rules', detail: 'Rules to auto-fix', documentation: 'Comma-separated rule names' },
];

const OMILINT_BOOLEAN_VALUES = [
  { label: 'true', detail: '[auto-fix] enabled value' },
  { label: 'false', detail: '[auto-fix] enabled value' },
];

function createConfigCompletion(label, detail, documentation = '') {
  const item = new vscode.CompletionItem(label, vscode.CompletionItemKind.Variable);
  item.insertText = label;
  item.detail = detail;
  if (documentation) {
    item.documentation = new vscode.MarkdownString(documentation);
  }
  return item;
}

function createConfigValueCompletion(label, detail) {
  const item = new vscode.CompletionItem(label, vscode.CompletionItemKind.EnumMember);
  item.insertText = label;
  item.detail = detail;
  return item;
}

function createEnumCompletion(label, detail) {
  const item = new vscode.CompletionItem(label, vscode.CompletionItemKind.EnumMember);
  item.insertText = label;
  item.detail = detail;
  return item;
}

function provideOmiLintCompletions(document, position) {
  const line = document.lineAt(position).text;
  const linePrefix = line.slice(0, position.character);

  // Determine current section
  let currentSection = '';
  for (let i = position.line; i >= 0; i--) {
    const text = document.lineAt(i).text;
    const sectionMatch = text.match(/^\s*\[([a-zA-Z\-]+)\]/);
    if (sectionMatch) {
      currentSection = sectionMatch[1];
      break;
    }
  }

  // Check if we're on the value side of = 
  const equalsIndex = linePrefix.indexOf('=');
  const isValuePosition = equalsIndex >= 0 && linePrefix.slice(equalsIndex).match(/=\s*[^=]*$/);

  if (isValuePosition) {
    // Provide values based on section and key
    if (currentSection === 'general') {
      const keyMatch = linePrefix.match(/^\s*([a-zA-Z_]+)\s*=/);
      const key = keyMatch ? keyMatch[1] : '';
      if (key === 'level') {
        return OMILINT_GENERAL_VALUES.map((entry) => createConfigValueCompletion(entry.label, entry.detail));
      }
    }
    if (currentSection === 'rules') {
      return OMILINT_RULE_VALUES.map((entry) => createConfigValueCompletion(entry.label, entry.detail));
    }
    if (currentSection === 'auto-fix') {
      const keyMatch = linePrefix.match(/^\s*([a-zA-Z_]+)\s*=/);
      const key = keyMatch ? keyMatch[1] : '';
      if (key === 'enabled') {
        return OMILINT_BOOLEAN_VALUES.map((entry) => createConfigValueCompletion(entry.label, entry.detail));
      }
    }
    return [];
  }

  // Provide keys based on section
  if (currentSection === 'general') {
    return OMILINT_CONFIG_KEYS.map((entry) => createConfigCompletion(entry.label, entry.detail, entry.documentation));
  }
  if (currentSection === 'rules') {
    return OMILINT_RULE_KEYS.map((entry) => createConfigCompletion(entry.label, entry.detail));
  }
  if (currentSection === 'auto-fix') {
    return OMILINT_AUTOFIX_KEYS.map((entry) => createConfigCompletion(entry.label, entry.detail, entry.documentation));
  }

  return [];
}

const TEST_KEYWORDS_SIMPLE = ['suite', 'test', 'expect', 'before', 'after', 'before_each', 'after_each', 'skip', 'async'];

const TEST_COMPLETIONS = [
  ...TEST_SNIPPETS.map((entry) => createSnippetCompletion(entry.label, entry.snippet, entry.detail, entry.documentation)),
  ...TEST_KEYWORDS_SIMPLE.map((keyword) => createKeywordCompletion(keyword)),
];

const USE_LEVEL_COMPLETIONS = USE_LEVEL_VALUES.map((value) => {
  const item = new vscode.CompletionItem(value, vscode.CompletionItemKind.EnumMember);
  item.insertText = value;
  item.detail = 'Omi @use level value';
  return item;
});

function getAliasMap(document) {
  const text = document.getText();
  const map = new Map();
  const regex = /(?:^|;)\s*@\s*import\s+"omi:([a-z]+)"\s+as\s+([A-Za-z_][A-Za-z0-9_]*)/gm;
  let match;
  while ((match = regex.exec(text)) !== null) {
    map.set(match[2], match[1]);
  }
  return map;
}

function getModuleMemberCompletions(moduleName) {
  const members = MODULE_MEMBERS[moduleName] || [];
  return members.map((entry) => createFunctionCompletion(entry, `${moduleName}.`));
}

function findCurrentCall(linePrefix) {
  let depth = 0;
  let inString = false;
  let quote = '';

  for (let i = linePrefix.length - 1; i >= 0; i -= 1) {
    const ch = linePrefix[i];
    const prev = linePrefix[i - 1];

    if (inString) {
      if (ch === quote && prev !== '\\') {
        inString = false;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      inString = true;
      quote = ch;
      continue;
    }

    if (ch === ')') {
      depth += 1;
      continue;
    }

    if (ch === '(') {
      if (depth === 0) {
        let end = i;
        let start = i - 1;
        while (start >= 0 && /\s/.test(linePrefix[start])) {
          start -= 1;
        }
        end = start + 1;
        while (start >= 0 && /[A-Za-z0-9_.]/.test(linePrefix[start])) {
          start -= 1;
        }

        const callee = linePrefix.slice(start + 1, end);
        if (!callee) {
          return null;
        }

        return {
          callee,
          argsText: linePrefix.slice(i + 1),
        };
      }
      depth -= 1;
    }
  }

  return null;
}

function countActiveParameter(argsText) {
  let depth = 0;
  let inString = false;
  let quote = '';
  let commas = 0;

  for (let i = 0; i < argsText.length; i += 1) {
    const ch = argsText[i];
    const prev = argsText[i - 1];

    if (inString) {
      if (ch === quote && prev !== '\\') {
        inString = false;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      inString = true;
      quote = ch;
      continue;
    }

    if ('([{'.includes(ch)) {
      depth += 1;
      continue;
    }

    if (')]}'.includes(ch)) {
      depth = Math.max(0, depth - 1);
      continue;
    }

    if (ch === ',' && depth === 0) {
      commas += 1;
    }
  }

  return commas;
}

function getSignatureEntry(callee, document) {
  if (callee.includes('.')) {
    const [alias, member] = callee.split('.');
    const aliasMap = getAliasMap(document);
    const moduleName = aliasMap.get(alias) || (MODULE_MEMBERS[alias] ? alias : null);
    if (!moduleName) {
      return null;
    }
    return (MODULE_MEMBERS[moduleName] || []).find((entry) => entry.label === member) || null;
  }

  return GLOBAL_ITEMS.find((entry) => entry.label === callee) || null;
}

function provideCompletionItems(
  document: vscode.TextDocument,
  position: vscode.Position,
  _token: vscode.CancellationToken,
  context: vscode.CompletionContext
) {
  const line = document.lineAt(position).text;
  const linePrefix = line.slice(0, position.character);
  const isTestLanguage = document.languageId === 'omi-test';
  const directive = /(?:^|;)\s*@\s*([A-Za-z_]\w*|)$/u.exec(linePrefix);

  if (directive) {
    const suffix = /^\w*/u.exec(line.slice(position.character))[0];
    return getDirectiveCompletions(position, directive[1], suffix);
  }

  if (/(?:^|;)\s*@\s*off\s+[A-Za-z_]*$/u.test(linePrefix)) {
    return OFF_FEATURES.map((feature) => createEnumCompletion(feature, 'Omi @off feature'));
  }

  if (/(?:^|;)\s*@\s*import\s+$/u.test(linePrefix)) {
    return MODULE_IMPORTS.map((entry) => createSnippetCompletion(
      entry.path, `"${entry.path}" as \${1:${entry.alias}}`, 'Omi standard library', entry.description
    ));
  }

  if (/@use\s+(level|rules|config|save)\s+$/u.test(linePrefix)) {
    const asItems = USE_AS_KEYWORDS.map((entry) => createEnumCompletion(entry.label, entry.detail));

    if (/@use\s+config\s+$/u.test(linePrefix)) {
      return [...asItems, ...USE_CONFIG_VALUE_HINTS.map((entry) => createEnumCompletion(entry.label, entry.detail))];
    }

    if (/@use\s+rules\s+$/u.test(linePrefix)) {
      return [...asItems, ...USE_RULES_VALUE_HINTS.map((entry) => createEnumCompletion(entry.label, entry.detail))];
    }

    if (/@use\s+save\s+$/u.test(linePrefix) && isTestLanguage) {
      return [...asItems, ...USE_SAVE_VALUE_HINTS.map((entry) => createEnumCompletion(entry.label, entry.detail))];
    }

    return asItems;
  }

  if (/@use\s+level\s+as\s+[A-Za-z_]*$/u.test(linePrefix)) {
    return USE_LEVEL_COMPLETIONS;
  }

  if (/@use\s+rules\s+as\s*$/u.test(linePrefix)) {
    return USE_RULES_VALUE_ONLY_HINTS.map((entry) => createEnumCompletion(entry.label, entry.detail));
  }

  if (/@use\s+config\s+as\s*$/u.test(linePrefix)) {
    return USE_CONFIG_VALUE_ONLY_HINTS.map((entry) => createEnumCompletion(entry.label, entry.detail));
  }

  if (isTestLanguage && /@use\s+save\s+as\s*$/u.test(linePrefix)) {
    return USE_SAVE_VALUE_ONLY_HINTS.map((entry) => createEnumCompletion(entry.label, entry.detail));
  }

  if (/@use\s+[A-Za-z_]*$/u.test(linePrefix)) {
    const flags = isTestLanguage ? USE_FLAGS_TEST : USE_FLAGS_COMMON;
    return flags.map((flag) => createEnumCompletion(flag, 'Omi @use option'));
  }

  if (context.triggerCharacter === ' ' || /@\s*import\s+"[^"]*$/u.test(linePrefix)) {
    return [];
  }

  const moduleAccessMatch = linePrefix.match(/([A-Za-z_][A-Za-z0-9_]*)\.([A-Za-z0-9_]*)$/u);
  if (moduleAccessMatch) {
    const alias = moduleAccessMatch[1];
    const aliasMap = getAliasMap(document);
    const moduleName = aliasMap.get(alias) || (MODULE_MEMBERS[alias] ? alias : null);
    if (moduleName) {
      return getModuleMemberCompletions(moduleName);
    }
  }

  if (isTestLanguage) {
    return [...GENERAL_COMPLETIONS, ...TEST_COMPLETIONS];
  }

  return GENERAL_COMPLETIONS;
}

function provideSignatureHelp(document, position) {
  const linePrefix = document.lineAt(position).text.slice(0, position.character);
  const call = findCurrentCall(linePrefix);
  if (!call) {
    return null;
  }

  const entry = getSignatureEntry(call.callee, document);
  if (!entry || !entry.signature) {
    return null;
  }

  const signatureHelp = new vscode.SignatureHelp();
  const signature = new vscode.SignatureInformation(
    entry.signature,
    new vscode.MarkdownString(entry.documentation || '')
  );

  signature.parameters = (entry.parameters || []).map(
    (parameter) => new vscode.ParameterInformation(parameter)
  );

  signatureHelp.signatures = [signature];
  signatureHelp.activeSignature = 0;
  signatureHelp.activeParameter = Math.min(
    countActiveParameter(call.argsText),
    Math.max(0, signature.parameters.length - 1)
  );

  return signatureHelp;
}

function formatTerminalCommand(args: string[], shellPath: string) {
  const shell = basename(shellPath.replace(/\\/g, '/')).toLowerCase().replace(/\.exe$/, '');
  const powerShellCommand = () =>
    `& ${args.map((arg) => `'${arg.replace(/['‘’]/gu, (quote) => quote.repeat(2))}'`).join(' ')}`;

  if (shell === 'powershell' || shell === 'pwsh' || (!shell && process.platform === 'win32')) {
    return powerShellCommand();
  }
  if (shell === 'cmd') {
    if (args.some((arg) => /[%"!]/u.test(arg))) {
      const encoded = Buffer.from(powerShellCommand(), 'utf16le').toString('base64');
      return `powershell.exe -NoProfile -EncodedCommand ${encoded}`;
    }
    return args.map((arg) => /^[\w./\\:-]+$/u.test(arg) ? arg : `"${arg}"`).join(' ');
  }
  return args.map((arg) => /^[\w./-]+$/u.test(arg) ? arg : `'${arg.replace(/['\\]/g, (char) => `'\\${char}'`)}'`).join(' ');
}

async function runOmiFile(command: 'run' | 'test', resource?: vscode.Uri) {
  const uri = resource ?? vscode.window.activeTextEditor?.document.uri;
  if (!uri || uri.scheme !== 'file') {
    await vscode.window.showWarningMessage('Open a saved Omi file to run it.');
    return;
  }

  const file = uri.fsPath;
  const filename = basename(file);
  const isTestFile = filename.toLowerCase().endsWith('.test.omi');
  if (!filename.toLowerCase().endsWith('.omi') || isTestFile !== (command === 'test')) {
    await vscode.window.showWarningMessage(
      command === 'test' ? 'Open a .test.omi file to run tests.' : 'Open an Omi source file to run it.'
    );
    return;
  }

  const document = await vscode.workspace.openTextDocument(uri);
  if (document.isDirty && !(await document.save())) {
    await vscode.window.showErrorMessage(`Could not save ${filename}.`);
    return;
  }

  const executable = vscode.workspace.getConfiguration('omi', uri)
    .get<string>('executablePath', 'omi').trim() || 'omi';
  const args = [executable, command, file];
  if (args.some((arg) => /[\x00-\x1f\x7f]/u.test(arg))) {
    await vscode.window.showErrorMessage('Omi cannot send paths containing control characters to the terminal.');
    return;
  }

  const terminal = vscode.window.createTerminal({
    name: `${command === 'test' ? 'Test' : 'Run'} ${filename}`,
    cwd: vscode.workspace.getWorkspaceFolder(uri)?.uri.fsPath ?? dirname(file),
  });
  terminal.show();
  terminal.sendText(formatTerminalCommand(args, vscode.env.shell));
}

export function activate(context: vscode.ExtensionContext) {
  const completionProvider = vscode.languages.registerCompletionItemProvider(
    { language: 'omi', scheme: 'file' },
    {
      provideCompletionItems,
    },
    '.',
    '@',
    ' '
  );

  const testCompletionProvider = vscode.languages.registerCompletionItemProvider(
    { language: 'omi-test', scheme: 'file' },
    {
      provideCompletionItems,
    },
    '.',
    '@',
    ' '
  );

  const configCompletionProvider = vscode.languages.registerCompletionItemProvider(
    { language: 'omi-config', scheme: 'file' },
    {
      provideCompletionItems: provideOmiLintCompletions,
    }
  );

  const signatureProvider = vscode.languages.registerSignatureHelpProvider(
    { language: 'omi', scheme: 'file' },
    {
      provideSignatureHelp,
    },
    '(',
    ','
  );

  const testSignatureProvider = vscode.languages.registerSignatureHelpProvider(
    { language: 'omi-test', scheme: 'file' },
    {
      provideSignatureHelp,
    },
    '(',
    ','
  );

  context.subscriptions.push(
    completionProvider, testCompletionProvider, configCompletionProvider, signatureProvider, testSignatureProvider,
    vscode.commands.registerCommand('omi.runFile', (uri?: vscode.Uri) => runOmiFile('run', uri)),
    vscode.commands.registerCommand('omi.testFile', (uri?: vscode.Uri) => runOmiFile('test', uri)),
  );
}

export function deactivate() {}

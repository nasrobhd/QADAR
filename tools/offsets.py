"""Half-open offsets. Conversion refuses a position inside a surrogate pair."""
from bisect import bisect_left

def boundaries(text):
    offsets = [0]
    for ch in text:
        if 0xd800 <= ord(ch) <= 0xdfff:
            raise ValueError('Isolated surrogate')
        offsets.append(offsets[-1] + (2 if ord(ch)>0xffff else 1))
    return offsets

def to_utf16(text, index):
    if not 0 <= index <= len(text):
        raise IndexError(index)
    return boundaries(text)[index]

def to_python(text, index):
    mapping = boundaries(text)
    i = bisect_left(mapping, index)
    if i == len(mapping) or mapping[i] != index:
        raise ValueError('Invalid UTF-16 boundary')
    return i
